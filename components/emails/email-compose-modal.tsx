"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Editor } from "@tiptap/react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import { Extension } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import UnderlineExtension from "@tiptap/extension-underline";
import LinkExtension from "@tiptap/extension-link";
import Paragraph from "@tiptap/extension-paragraph";
import Placeholder from "@tiptap/extension-placeholder";
import { TextStyle } from "@tiptap/extension-text-style";
import Color from "@tiptap/extension-color";
import Highlight from "@tiptap/extension-highlight";
import TextAlign from "@tiptap/extension-text-align";
import ImageExtension from "@tiptap/extension-image";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableHeader } from "@tiptap/extension-table-header";
import { TableCell } from "@tiptap/extension-table-cell";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  BoldIcon,
  Check,
  ChevronDown,
  FileSignature,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  ListOrderedIcon,
  ImageIcon,
  LetterText,
  Maximize2,
  Minimize2,
  MoreVertical,
  Paperclip,
  Quote,
  RedoIcon,
  RemoveFormatting,
  Send,
  Smile,
  StrikethroughIcon,
  Trash2,
  UnderlineIcon,
  UndoIcon,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useSendEmail } from "@/hooks/use-email";
import { useOrgStore } from "@/stores/org-store";
import { useAuthStore } from "@/stores/auth-store";
import { useSignatureStore } from "@/stores/signature-store";
import { Button } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// ─── Types ───────────────────────────────────────────────────────────────────

type FontSizeValue = "12px" | "14px" | "18px" | "28px";
type TextAlignValue = "left" | "center" | "right";
type ComposeErrors = Partial<Record<"to" | "cc" | "bcc" | "subject" | "body", string>>;

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    fontSize: {
      setFontSize: (fontSize: string) => ReturnType;
      unsetFontSize: () => ReturnType;
    };
  }
}

export interface EmailComposeModalProps {
  /** Whether the compose window is visible */
  isOpen: boolean;
  /** Called when the user closes or successfully sends */
  onClose: () => void;
  /** Pre-fill the To field */
  defaultTo?: string;
}

// ─── Constants ───────────────────────────────────────────────────────────────

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const GMAIL_COLORS = [
  "#000000", "#434343", "#666666", "#999999", "#b7b7b7", "#cccccc", "#d9d9d9", "#efefef",
  "#ff0000", "#ff9900", "#ffff00", "#00ff00", "#00ffff", "#0000ff", "#9900ff", "#ff00ff",
  "#f4cccc", "#fce5cd", "#fff2cc", "#d9ead3", "#d0e0e3", "#cfe2f3", "#d9d2e9", "#ead1dc",
  "#ea9999", "#f9cb9c", "#ffe599", "#b6d7a8", "#a2c4c9", "#9fc5e8", "#b4a7d6", "#d5a6bd",
  "#e06666", "#f6b26b", "#ffd966", "#93c47d", "#76a5af", "#6fa8dc", "#8e7cc3", "#c27ba0",
  "#cc0000", "#e69138", "#f1c232", "#6aa84f", "#45818e", "#3d85c6", "#674ea7", "#a64d79",
  "#990000", "#b45f06", "#bf9000", "#38761d", "#134f5c", "#0b5394", "#351c75", "#741b47",
  "#660000", "#783f04", "#7f6000", "#274e13", "#0c343d", "#073763", "#20124d", "#4c1130",
];

const FONT_SIZES: Array<{ label: string; value: FontSizeValue; previewClass: string }> = [
  { label: "Small", value: "12px", previewClass: "text-xs" },
  { label: "Normal", value: "14px", previewClass: "text-base" },
  { label: "Large", value: "18px", previewClass: "text-xl" },
  { label: "Huge", value: "28px", previewClass: "text-4xl" },
];

// ─── TipTap Extensions ───────────────────────────────────────────────────────

const FontSizeExtension = Extension.create({
  name: "fontSize",
  addGlobalAttributes() {
    return [
      {
        types: ["textStyle"],
        attributes: {
          fontSize: {
            default: null,
            parseHTML: (element: HTMLElement) => element.style.fontSize.replace(/["']+/g, "") || null,
            renderHTML: (attributes: { fontSize?: string | null }) => {
              if (!attributes.fontSize) return {};
              return { style: `font-size: ${attributes.fontSize} !important` };
            },
          },
        },
      },
    ];
  },
  addCommands() {
    return {
      setFontSize:
        (fontSize: string) =>
        ({ chain }) =>
          chain().setMark("textStyle", { fontSize }).run(),
      unsetFontSize:
        () =>
        ({ chain }) =>
          chain().setMark("textStyle", { fontSize: null }).removeEmptyTextStyle().run(),
    };
  },
});

const EmailImageExtension = ImageExtension.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute("width"),
        renderHTML: (attributes: { width?: number | string | null; align?: TextAlignValue | null }) => {
          if (!attributes.width) return {};
          const margin = getImageMargin(attributes.align ?? "left");
          return {
            width: attributes.width,
            style: `display: block; max-width: ${attributes.width}px; width: ${attributes.width}px; height: auto; margin: ${margin};`,
          };
        },
      },
      align: {
        default: "left",
        parseHTML: (element: HTMLElement) => (element.getAttribute("data-align") as TextAlignValue | null) ?? "left",
        renderHTML: (attributes: { align?: TextAlignValue | null }) => ({
          "data-align": attributes.align ?? "left",
        }),
      },
    };
  },
});

const SignatureTable = Table.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      style: {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute("style"),
        renderHTML: (attributes) => (attributes.style ? { style: attributes.style } : {}),
      },
      cellpadding: {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute("cellpadding"),
        renderHTML: (attributes) => (attributes.cellpadding ? { cellpadding: attributes.cellpadding } : {}),
      },
      cellspacing: {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute("cellspacing"),
        renderHTML: (attributes) => (attributes.cellspacing ? { cellspacing: attributes.cellspacing } : {}),
      },
      border: {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute("border"),
        renderHTML: (attributes) => (attributes.border ? { border: attributes.border } : {}),
      },
      role: {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute("role"),
        renderHTML: (attributes) => (attributes.role ? { role: attributes.role } : {}),
      },
    };
  },
});

const SignatureTableRow = TableRow.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      style: {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute("style"),
        renderHTML: (attributes) => (attributes.style ? { style: attributes.style } : {}),
      },
    };
  },
});

const SignatureTableCell = TableCell.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      style: {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute("style"),
        renderHTML: (attributes) => (attributes.style ? { style: attributes.style } : {}),
      },
      valign: {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute("valign"),
        renderHTML: (attributes) => (attributes.valign ? { valign: attributes.valign } : {}),
      },
    };
  },
});

const SignatureParagraph = Paragraph.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      style: {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute("style"),
        renderHTML: (attributes) => (attributes.style ? { style: attributes.style } : {}),
      },
    };
  },
});

const SignatureLink = LinkExtension.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      style: {
        default: null,
        parseHTML: (element: HTMLElement) => element.getAttribute("style"),
        renderHTML: (attributes) => (attributes.style ? { style: attributes.style } : {}),
      },
    };
  },
});

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getImageMargin(align: TextAlignValue): string {
  if (align === "center") return "auto";
  if (align === "right") return "8px 0 8px auto";
  return "8px 0";
}

function parseEmailList(value: string): string[] {
  return value.split(/[;,]/).map((e) => e.trim()).filter(Boolean);
}

function findInvalidEmail(value: string): string | null {
  return parseEmailList(value).find((e) => !EMAIL_REGEX.test(e)) ?? null;
}

function htmlToPlainText(html: string): string {
  return html
    .replace(/<br\s*\/?>(\n)?/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<\/div>/gi, "\n")
    .replace(/<\/li>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function plainTextToHtml(value: string): string {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `<p>${line}</p>`)
    .join("");
}

function buildPlainTextSignature({ name, email, organizationName }: { name?: string | null; email?: string | null; organizationName?: string | null }): string {
  return ["Regards,", name, organizationName, email].filter(Boolean).join("\n");
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

function insertLinkFromBottom(editor: Editor | null) {
  if (!editor) return;
  const value = window.prompt("Enter link URL");
  const trimmed = value?.trim();
  if (!trimmed) return;
  const href = trimmed.startsWith("http") ? trimmed : `https://${trimmed}`;
  editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
}

function getEditorFontSize(editor: Editor): FontSizeValue {
  const fontSize = editor.getAttributes("textStyle").fontSize as string | undefined;
  return FONT_SIZES.some((s) => s.value === fontSize) ? (fontSize as FontSizeValue) : "14px";
}

function getEditorTextAlign(editor: Editor): TextAlignValue {
  if (editor.isActive({ textAlign: "center" })) return "center";
  if (editor.isActive({ textAlign: "right" })) return "right";
  return "left";
}

function setEditorFontSize(editor: Editor, fontSize: FontSizeValue) {
  editor.chain().focus().setFontSize(fontSize).run();
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function EmailComposeModal({ isOpen, onClose, defaultTo = "" }: EmailComposeModalProps) {
  const activeOrg = useOrgStore((s) => s.activeOrg);
  const user = useAuthStore((s) => s.user);
  const savedSignatureHtml = useSignatureStore((s) => s.savedSignatureHtml);
  const orgId = activeOrg?.id || "";

  const [isMinimized, setIsMinimized] = useState(false);
  const [to, setTo] = useState(defaultTo);
  const [cc, setCc] = useState("");
  const [bcc, setBcc] = useState("");
  const [isCcBccOpen, setIsCcBccOpen] = useState(false);
  const [isFormattingOpen, setIsFormattingOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [bodyHtml, setBodyHtml] = useState("");
  const [errors, setErrors] = useState<ComposeErrors>({});
  const [attachments, setAttachments] = useState<File[]>([]);
  const attachmentInputRef = useRef<HTMLInputElement | null>(null);

  const sendEmail = useSendEmail(orgId);

  // Sync defaultTo when it changes (e.g. opened for a different lead)
  useEffect(() => {
    if (isOpen) {
      setTo(defaultTo);
    }
  }, [isOpen, defaultTo]);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        paragraph: false, // Disable default paragraph to use our extended one
      }),
      SignatureParagraph,
      UnderlineExtension,
      SignatureLink.configure({ openOnClick: false }),
      Placeholder.configure({ placeholder: "Write your email message here..." }),
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      FontSizeExtension,
      TextAlign.configure({ types: ["paragraph", "heading"] }),
      EmailImageExtension.configure({ inline: false, allowBase64: true }),
      SignatureTable.configure({ resizable: false }),
      SignatureTableRow,
      TableHeader,
      SignatureTableCell,
    ],
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "min-h-[360px] px-0 py-2 text-sm leading-6 text-slate-950 outline-none [font-weight:400]",
        spellcheck: "true",
      },
    },
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      setBodyHtml(html);
      setBody(htmlToPlainText(html));
    },
  });

  const attachmentPreviews = useMemo(
    () => attachments.map((file) => ({ file, previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : null })),
    [attachments]
  );

  useEffect(() => {
    return () => { attachmentPreviews.forEach((a) => { if (a.previewUrl) URL.revokeObjectURL(a.previewUrl); }); };
  }, [attachmentPreviews]);

  const hasContent = Boolean(to.trim() || cc.trim() || bcc.trim() || subject.trim() || body.trim() || attachments.length > 0);

  const reset = () => {
    setTo(defaultTo);
    setCc("");
    setBcc("");
    setIsCcBccOpen(false);
    setIsFormattingOpen(false);
    setSubject("");
    setBody("");
    setBodyHtml("");
    setAttachments([]);
    if (attachmentInputRef.current) attachmentInputRef.current.value = "";
    editor?.commands.clearContent();
    setErrors({});
  };

  const handleClose = () => {
    if (hasContent && !window.confirm("Discard this message?")) return;
    reset();
    onClose();
  };

  const validate = () => {
    const next: ComposeErrors = {};
    const invalidTo = findInvalidEmail(to);
    const invalidCc = findInvalidEmail(cc);
    const invalidBcc = findInvalidEmail(bcc);
    if (parseEmailList(to).length === 0) next.to = "Add at least one recipient.";
    else if (invalidTo) next.to = `Invalid email: ${invalidTo}`;
    if (invalidCc) next.cc = `Invalid email: ${invalidCc}`;
    if (invalidBcc) next.bcc = `Invalid email: ${invalidBcc}`;
    if (!subject.trim()) next.subject = "Subject is required.";
    if (!body.trim()) next.body = "Message body is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!orgId) { toast.error("Select an organization before sending email."); return; }
    if (!validate()) return;
    try {
      await sendEmail.mutateAsync({
        to: parseEmailList(to),
        cc: parseEmailList(cc),
        bcc: parseEmailList(bcc),
        subject: subject.trim(),
        body: body.trim(),
        html: bodyHtml,
        attachments,
      });
      reset();
      onClose();
    } catch {
      // Error handled by hook
    }
  };

  const handleAttachmentChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length) setAttachments((cur) => [...cur, ...files]);
  };

  const removeAttachment = (index: number) => {
    setAttachments((cur) => cur.filter((_, i) => i !== index));
  };

  const insertImageFromUrl = () => {
    const src = window.prompt("Enter image URL")?.trim();
    if (!src) return;
    if (!/^https?:\/\//i.test(src)) { toast.error("Enter a valid image URL starting with http:// or https://."); return; }
    editor?.chain().focus().setImage({ src, width: 360 } as Parameters<ReturnType<typeof editor.chain>['setImage']>[0]).updateAttributes("image", { align: "left" }).run();
  };

  const insertSignature = () => {
    if (!editor) return;
    
    // Always insert at the very end of the document
    const endPos = editor.state.doc.content.size;
    // Capture the user's current cursor position so it doesn't jump to the bottom
    const currentPos = editor.state.selection.from;
    
    const htmlToInsert = savedSignatureHtml || buildPlainTextSignature({ name: user?.name, email: user?.email, organizationName: activeOrg?.name });
    if (!htmlToInsert) { toast.error("No signature details found."); return; }
    
    const finalHtml = savedSignatureHtml ? htmlToInsert : plainTextToHtml(htmlToInsert as string);
    
    editor.chain()
      .insertContentAt(endPos, `<p></p><p></p>${finalHtml}`)
      .setTextSelection(currentPos)
      .focus()
      .run();
  };

  if (!isOpen) return null;

  const modal = (
    <form
      onSubmit={handleSubmit}
      className={isMinimized
        ? "fixed inset-x-3 bottom-3 z-50 flex overflow-hidden rounded-t-lg border border-slate-300 bg-white shadow-2xl sm:left-auto sm:right-6 sm:w-[360px]"
        : "fixed inset-x-3 bottom-3 z-50 flex flex-col overflow-hidden rounded-t-lg border border-slate-300 bg-white shadow-2xl sm:left-auto sm:right-6 sm:w-[640px]" +
          " h-[85vh] max-h-[680px]"
      }
    >
      {/* Header */}
      <div className="flex h-11 items-center justify-between bg-slate-800 px-4 text-white">
        <h2 className="text-sm font-semibold">New Message</h2>
        <div className="flex items-center gap-1">
          <Button type="button" variant="ghost" size="icon-sm" onClick={() => setIsMinimized((v) => !v)}
            className="text-white hover:bg-white/10 hover:text-white"
            aria-label={isMinimized ? "Restore" : "Minimize"}>
            {isMinimized ? <Maximize2 className="h-4 w-4" /> : <Minimize2 className="h-4 w-4" />}
          </Button>
          <Button type="button" variant="ghost" size="icon-sm" onClick={handleClose}
            className="text-white hover:bg-white/10 hover:text-white" aria-label="Close">
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {!isMinimized && (
        <>
          <div className="flex-1 overflow-y-auto px-4 py-2">
            <ComposeLine label="To" error={errors.to}>
              <Input type="text" value={to} onChange={(e) => setTo(e.target.value)}
                placeholder="customer@example.com" aria-invalid={Boolean(errors.to)}
                className="h-9 rounded-none border-0 px-0 shadow-none focus-visible:ring-0" />
            </ComposeLine>

            <div className="border-b border-slate-200 py-1">
              <div className="flex items-center justify-between gap-3">
                <Label className="w-14 shrink-0 text-xs font-medium text-slate-500">More</Label>
                <Button type="button" variant="ghost" size="sm" onClick={() => setIsCcBccOpen((v) => !v)}
                  className="h-8 px-2 text-xs text-slate-600">
                  {isCcBccOpen ? "Hide CC/BCC" : "Add CC/BCC"}
                </Button>
              </div>
            </div>

            {isCcBccOpen && (
              <div className="grid gap-0 sm:grid-cols-2 sm:gap-4">
                <ComposeLine label="CC" error={errors.cc}>
                  <Input type="text" value={cc} onChange={(e) => setCc(e.target.value)}
                    placeholder="manager@example.com" aria-invalid={Boolean(errors.cc)}
                    className="h-9 rounded-none border-0 px-0 shadow-none focus-visible:ring-0" />
                </ComposeLine>
                <ComposeLine label="BCC" error={errors.bcc}>
                  <Input type="text" value={bcc} onChange={(e) => setBcc(e.target.value)}
                    placeholder="archive@example.com" aria-invalid={Boolean(errors.bcc)}
                    className="h-9 rounded-none border-0 px-0 shadow-none focus-visible:ring-0" />
                </ComposeLine>
              </div>
            )}

            <ComposeLine label="Subject" error={errors.subject}>
              <Input value={subject} onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject" aria-invalid={Boolean(errors.subject)}
                className="h-9 rounded-none border-0 px-0 shadow-none focus-visible:ring-0" />
            </ComposeLine>

            <div className="flex flex-1 flex-col pt-3">
              <style>{`
                .email-rich-editor .ProseMirror table p {
                  margin: 0 !important;
                  padding: 0 !important;
                  line-height: inherit;
                }
                .email-rich-editor .ProseMirror table {
                  width: auto !important;
                }
                .email-rich-editor .ProseMirror td {
                  border: none;
                }
              `}</style>
              <div
                className="email-rich-editor min-h-[180px] flex-1 border-0 px-0 shadow-none [&_.ProseMirror]:[font-weight:400] [&_.ProseMirror]:text-slate-950 [&_.ProseMirror_b]:[font-weight:900] [&_.ProseMirror_strong]:[font-weight:900] [&_.ProseMirror_p]:my-2 [&_.ProseMirror_ul]:my-2 [&_.ProseMirror_ul]:ml-5 [&_.ProseMirror_ul]:list-disc [&_.ProseMirror_ol]:my-2 [&_.ProseMirror_ol]:ml-5 [&_.ProseMirror_ol]:list-decimal [&_.ProseMirror_a]:text-blue-600 [&_.ProseMirror_a]:underline [&_.ProseMirror.is-editor-empty:first-child::before]:pointer-events-none [&_.ProseMirror.is-editor-empty:first-child::before]:float-left [&_.ProseMirror.is-editor-empty:first-child::before]:h-0 [&_.ProseMirror.is-editor-empty:first-child::before]:text-slate-400 [&_.ProseMirror.is-editor-empty:first-child::before]:content-[attr(data-placeholder)]"
                aria-invalid={Boolean(errors.body)}
              >
                <EditorContent editor={editor} />
              </div>
              {errors.body && <p className="mt-1 text-xs text-red-600">{errors.body}</p>}
            </div>
          </div>

          <div className="border-t bg-white px-4 py-3">
            <input ref={attachmentInputRef} type="file" multiple className="hidden" onChange={handleAttachmentChange} />
            {isFormattingOpen && <RichTextToolbar editor={editor} />}
            {attachmentPreviews.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {attachmentPreviews.map(({ file, previewUrl }, index) =>
                  previewUrl ? (
                    <div key={file.name + index} className="group relative flex w-[180px] overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
                      <div className="h-16 w-16 shrink-0 bg-slate-100">
                        <img src={previewUrl} alt="" className="h-full w-full object-cover" />
                      </div>
                      <div className="min-w-0 flex-1 px-2 py-1.5">
                        <div className="truncate text-xs font-medium text-slate-700">{file.name}</div>
                        <div className="mt-0.5 text-[11px] text-slate-400">{formatFileSize(file.size)}</div>
                      </div>
                      <button type="button" aria-label={"Remove " + file.name}
                        className="absolute right-1 top-1 rounded-full bg-white/90 p-0.5 text-slate-500 opacity-0 shadow-sm hover:text-red-600 group-hover:opacity-100"
                        onClick={() => removeAttachment(index)}>
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <span key={file.name + index} className="inline-flex max-w-[240px] items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                      <Paperclip className="h-3.5 w-3.5 shrink-0" />
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-slate-700">{file.name}</span>
                        <span className="block text-[11px] text-slate-400">{formatFileSize(file.size)}</span>
                      </span>
                      <button type="button" aria-label={"Remove " + file.name}
                        className="text-slate-400 hover:text-red-600" onClick={() => removeAttachment(index)}>
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  )
                )}
              </div>
            )}
            <div className="mt-3 flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-1.5">
                <Button type="submit" disabled={sendEmail.isSending} className="h-10 rounded-full px-5">
                  <Send className="h-4 w-4" />
                  {sendEmail.isSending ? "Sending..." : "Send"}
                </Button>
                <GmailActionButton label="Formatting options" active={isFormattingOpen} onClick={() => setIsFormattingOpen((v) => !v)}>
                  <LetterText className="h-4 w-4" />
                </GmailActionButton>
                <GmailActionButton label="Attach files" onClick={() => attachmentInputRef.current?.click()}>
                  <Paperclip className="h-4 w-4" />
                </GmailActionButton>
                <GmailActionButton label="Insert link" onClick={() => insertLinkFromBottom(editor)}>
                  <LinkIcon className="h-4 w-4" />
                </GmailActionButton>
                <GmailActionButton label="Insert emoji">
                  <Smile className="h-4 w-4" />
                </GmailActionButton>
                <GmailActionButton label="Insert image" onClick={insertImageFromUrl}>
                  <ImageIcon className="h-4 w-4" />
                </GmailActionButton>
                <GmailActionButton label="Insert signature" onClick={insertSignature}>
                  <FileSignature className="h-4 w-4" />
                </GmailActionButton>
                <GmailActionButton label="More options">
                  <MoreVertical className="h-4 w-4" />
                </GmailActionButton>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="hidden text-xs text-slate-400 sm:inline">{body.length} characters</span>
                <GmailActionButton label="Discard draft" onClick={reset} disabled={sendEmail.isSending} danger>
                  <Trash2 className="h-4 w-4" />
                </GmailActionButton>
              </div>
            </div>
          </div>
        </>
      )}
    </form>
  );

  return createPortal(modal, document.body);
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function ComposeLine({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-slate-200 py-1">
      <div className="flex items-center gap-3">
        <Label className="w-14 shrink-0 text-xs font-medium text-slate-500">{label}</Label>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
      {error && <p className="ml-[68px] mt-0.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}

type RichEditorState = {
  isBold: boolean; isItalic: boolean; isUnderline: boolean; isStrike: boolean;
  isImage: boolean; imageWidth: number | null; imageAlign: TextAlignValue;
  fontSize: FontSizeValue; textAlign: TextAlignValue; textColor: string;
  backgroundColor: string; isBulletList: boolean; isOrderedList: boolean;
  isBlockquote: boolean; isLink: boolean; canUndo: boolean; canRedo: boolean;
};

function RichTextToolbar({ editor }: { editor: Editor | null }) {
  if (!editor) return null;
  const editorState = useEditorState<RichEditorState>({
    editor,
    selector: ({ editor }) => ({
      isBold: editor.isActive("bold"),
      isItalic: editor.isActive("italic"),
      isUnderline: editor.isActive("underline"),
      isStrike: editor.isActive("strike"),
      isImage: editor.isActive("image"),
      imageWidth: (editor.getAttributes("image").width as number | undefined) ?? null,
      imageAlign: (editor.getAttributes("image").align as TextAlignValue | undefined) ?? "left",
      fontSize: getEditorFontSize(editor),
      textAlign: getEditorTextAlign(editor),
      textColor: (editor.getAttributes("textStyle").color as string | undefined) ?? "#111827",
      backgroundColor: (editor.getAttributes("highlight").color as string | undefined) ?? "transparent",
      isBulletList: editor.isActive("bulletList"),
      isOrderedList: editor.isActive("orderedList"),
      isBlockquote: editor.isActive("blockquote"),
      isLink: editor.isActive("link"),
      canUndo: editor.can().undo(),
      canRedo: editor.can().redo(),
    }),
  });
  return (
    <div className="flex w-fit max-w-full flex-wrap items-center gap-1 rounded-full bg-slate-100 px-3 py-2">
      <ToolbarButton label="Undo" onClick={() => editor.chain().focus().undo().run()} disabled={!editorState.canUndo}>
        <UndoIcon className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton label="Redo" onClick={() => editor.chain().focus().redo().run()} disabled={!editorState.canRedo}>
        <RedoIcon className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarDivider />
      <InlineEditorControls editor={editor} editorState={editorState} />
    </div>
  );
}

function InlineEditorControls({ editor, editorState }: { editor: Editor; editorState: RichEditorState }) {
  return (
    <>
      {editorState.isImage && (
        <><ImageSizeControls editor={editor} imageWidth={editorState.imageWidth} imageAlign={editorState.imageAlign} /><ToolbarDivider /></>
      )}
      <FontSizeDropdown editor={editor} fontSize={editorState.fontSize} />
      <ToolbarDivider />
      <ToggleButton label="Bold" pressed={editorState.isBold} onPressedChange={() => editor.chain().focus().toggleBold().run()}><BoldIcon className="h-4 w-4" /></ToggleButton>
      <ToggleButton label="Italic" pressed={editorState.isItalic} onPressedChange={() => editor.chain().focus().toggleItalic().run()}><ItalicIcon className="h-4 w-4" /></ToggleButton>
      <ToggleButton label="Underline" pressed={editorState.isUnderline} onPressedChange={() => editor.chain().focus().toggleUnderline().run()}><UnderlineIcon className="h-4 w-4" /></ToggleButton>
      <TextColorPopover editor={editor} textColor={editorState.textColor} backgroundColor={editorState.backgroundColor} />
      <ToolbarDivider />
      <AlignmentDropdown editor={editor} align={editorState.textAlign} />
      <ToggleButton label="Bullet list" pressed={editorState.isBulletList} onPressedChange={() => editor.chain().focus().toggleBulletList().run()}><ListIcon className="h-4 w-4" /></ToggleButton>
      <ToggleButton label="Numbered list" pressed={editorState.isOrderedList} onPressedChange={() => editor.chain().focus().toggleOrderedList().run()}><ListOrderedIcon className="h-4 w-4" /></ToggleButton>
      <MoreFormattingDropdown editor={editor} editorState={editorState} />
    </>
  );
}

function ImageSizeControls({ editor, imageWidth, imageAlign }: { editor: Editor; imageWidth: number | null; imageAlign: TextAlignValue }) {
  const sizes = [{ label: "Small", width: 240 }, { label: "Medium", width: 360 }, { label: "Large", width: 520 }];
  const alignments: Array<{ label: string; value: TextAlignValue; icon: React.ReactNode }> = [
    { label: "Left", value: "left", icon: <AlignLeft className="h-3.5 w-3.5" /> },
    { label: "Center", value: "center", icon: <AlignCenter className="h-3.5 w-3.5" /> },
    { label: "Right", value: "right", icon: <AlignRight className="h-3.5 w-3.5" /> },
  ];
  return (
    <div className="flex items-center gap-1 rounded-full bg-white/70 px-1 py-0.5">
      {sizes.map((s) => (
        <button key={s.width} type="button" title={s.label + " image"} aria-label={s.label + " image"}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => editor.chain().focus().updateAttributes("image", { width: s.width }).run()}
          className={["rounded-full px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200", imageWidth === s.width ? "bg-blue-100 text-blue-800" : ""].join(" ")}>
          {s.label}
        </button>
      ))}
      <ToolbarDivider />
      {alignments.map((a) => (
        <button key={a.value} type="button" title={a.label + " align"} aria-label={a.label + " align"}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => editor.chain().focus().updateAttributes("image", { align: a.value }).run()}
          className={["rounded-full p-1.5 text-slate-600 hover:bg-slate-200", imageAlign === a.value ? "bg-blue-100 text-blue-800" : ""].join(" ")}>
          {a.icon}
        </button>
      ))}
      <ToolbarDivider />
      <button type="button" title="Remove image" aria-label="Remove image"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => editor.chain().focus().deleteSelection().run()}
        className="rounded-full px-2 py-1 text-xs font-medium text-slate-600 hover:bg-red-50 hover:text-red-600">
        Remove
      </button>
    </div>
  );
}

function FontSizeDropdown({ editor, fontSize }: { editor: Editor; fontSize: FontSizeValue }) {
  const [selectedSize, setSelectedSize] = useState<FontSizeValue>(fontSize);
  useEffect(() => { setSelectedSize(fontSize); }, [fontSize]);
  const handleSelectSize = (next: FontSizeValue) => { setSelectedSize(next); setEditorFontSize(editor, next); };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" title="Font size" aria-label="Font size" className="flex h-8 items-center gap-1 rounded px-2 text-slate-700 hover:bg-slate-200 data-[state=open]:bg-blue-100 data-[state=open]:text-blue-800">
          <LetterText className="h-4 w-4" /><ChevronDown className="h-3 w-3" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48 rounded-md border border-slate-200 bg-white p-2 shadow-lg">
        {FONT_SIZES.map((s) => (
          <DropdownMenuItem key={s.value} onSelect={() => handleSelectSize(s.value)}
            className="flex cursor-pointer items-center gap-3 rounded px-3 py-2 text-slate-800">
            <span className="flex h-5 w-5 items-center justify-center">{selectedSize === s.value && <Check className="h-4 w-4" />}</span>
            <span className={s.previewClass}>{s.label}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function AlignmentDropdown({ editor, align }: { editor: Editor; align: TextAlignValue }) {
  const alignments: Array<{ label: string; value: TextAlignValue; icon: React.ReactNode }> = [
    { label: "Align left", value: "left", icon: <AlignLeft className="h-4 w-4" /> },
    { label: "Align center", value: "center", icon: <AlignCenter className="h-4 w-4" /> },
    { label: "Align right", value: "right", icon: <AlignRight className="h-4 w-4" /> },
  ];
  const activeIcon = alignments.find((a) => a.value === align)?.icon ?? <AlignLeft className="h-4 w-4" />;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" title="Align" aria-label="Align" className="flex h-8 items-center gap-1 rounded px-2 text-slate-700 hover:bg-slate-200 data-[state=open]:bg-blue-100 data-[state=open]:text-blue-800">
          {activeIcon}<ChevronDown className="h-3 w-3" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-16 rounded-md border border-slate-200 bg-white p-1 shadow-lg">
        {alignments.map((a) => (
          <DropdownMenuItem key={a.value} title={a.label} aria-label={a.label}
            onSelect={() => editor.chain().focus().setTextAlign(a.value).run()}
            className={["flex h-9 cursor-pointer items-center justify-center rounded text-slate-700", align === a.value ? "bg-blue-100 text-blue-800" : ""].join(" ")}>
            {a.icon}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function MoreFormattingDropdown({ editor, editorState }: { editor: Editor; editorState: RichEditorState }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" title="More formatting" aria-label="More formatting" className="flex h-8 items-center gap-1 rounded px-2 text-slate-700 hover:bg-slate-200 data-[state=open]:bg-blue-100 data-[state=open]:text-blue-800">
          <ChevronDown className="h-4 w-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-14 rounded-md border border-slate-200 bg-white p-1 shadow-lg">
        <DropdownMenuItem title="Clear formatting" aria-label="Clear formatting" onSelect={() => editor.chain().focus().clearNodes().unsetAllMarks().run()} className="flex h-9 cursor-pointer items-center justify-center rounded text-slate-700"><RemoveFormatting className="h-4 w-4" /></DropdownMenuItem>
        <DropdownMenuItem title="Strikethrough" aria-label="Strikethrough" onSelect={() => editor.chain().focus().toggleStrike().run()} className={["flex h-9 cursor-pointer items-center justify-center rounded text-slate-700", editorState.isStrike ? "bg-blue-100 text-blue-800" : ""].join(" ")}><StrikethroughIcon className="h-4 w-4" /></DropdownMenuItem>
        <DropdownMenuItem title="Quote" aria-label="Quote" onSelect={() => editor.chain().focus().toggleBlockquote().run()} className={["flex h-9 cursor-pointer items-center justify-center rounded text-slate-700", editorState.isBlockquote ? "bg-blue-100 text-blue-800" : ""].join(" ")}><Quote className="h-4 w-4" /></DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function TextColorPopover({ editor, textColor, backgroundColor }: { editor: Editor; textColor: string; backgroundColor: string }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" title="Text colour" aria-label="Text colour" className="flex h-7 min-w-7 items-center justify-center gap-1 rounded px-2 text-slate-700 hover:bg-slate-200">
          <span className="relative text-sm font-semibold leading-none">A<span className="absolute -bottom-1 left-0 h-0.5 w-full rounded" style={{ backgroundColor: textColor }} /></span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[400px] p-4">
        <div className="grid grid-cols-2 gap-5">
          <ColorPalette title="Background colour" colors={["transparent", ...GMAIL_COLORS]} activeColor={backgroundColor}
            onSelect={(c) => { if (c === "transparent") { editor.chain().focus().unsetHighlight().run(); return; } editor.chain().focus().toggleHighlight({ color: c }).run(); }} />
          <ColorPalette title="Text colour" colors={GMAIL_COLORS} activeColor={textColor} onSelect={(c) => editor.chain().focus().setColor(c).run()} />
        </div>
        <div className="mt-3 flex justify-end gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().unsetHighlight().run()}>Reset background</Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().unsetColor().run()}>Reset text</Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function ColorPalette({ title, colors, activeColor, onSelect }: { title: string; colors: string[]; activeColor: string; onSelect: (color: string) => void }) {
  return (
    <div>
      <div className="mb-2 text-sm font-medium text-slate-700">{title}</div>
      <div className="grid grid-cols-8 gap-1">
        {colors.map((color) => {
          const isTransparent = color === "transparent";
          const isActive = color.toLowerCase() === activeColor.toLowerCase();
          return (
            <button key={`${title}-${color}`} type="button" title={isTransparent ? "No colour" : color}
              aria-label={isTransparent ? `Clear ${title}` : `Set ${title} ${color}`}
              onClick={() => onSelect(color)}
              className={["h-5 w-5 border transition-transform hover:scale-110", isActive ? "border-slate-950 ring-1 ring-slate-950" : "border-slate-200", isTransparent ? "bg-white" : ""].join(" ")}
              style={isTransparent ? { backgroundImage: "linear-gradient(45deg,#e2e8f0 25%,transparent 25%),linear-gradient(-45deg,#e2e8f0 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#e2e8f0 75%),linear-gradient(-45deg,transparent 75%,#e2e8f0 75%)", backgroundPosition: "0 0,0 10px,10px -10px,-10px 0", backgroundSize: "20px 20px" } : { backgroundColor: color }} />
          );
        })}
      </div>
    </div>
  );
}

function ToggleButton({ label, pressed, children, onPressedChange }: { label: string; pressed: boolean; children: React.ReactNode; onPressedChange: () => void }) {
  return (
    <Toggle size="sm" pressed={pressed} onPressedChange={onPressedChange} aria-label={label} title={label}
      className={pressed ? "bg-blue-100 text-blue-800 hover:bg-blue-100" : "text-slate-700"}>
      {children}
    </Toggle>
  );
}

function ToolbarButton({ disabled, label, children, onClick }: { disabled?: boolean; label: string; children: React.ReactNode; onClick: () => void }) {
  return (
    <button type="button" title={label} aria-label={label} disabled={disabled} onClick={onClick}
      className={["flex h-8 w-8 items-center justify-center rounded text-slate-600 transition-colors hover:bg-slate-100", disabled ? "cursor-not-allowed opacity-40 hover:bg-transparent" : ""].join(" ")}>
      {children}
    </button>
  );
}

function ToolbarDivider() {
  return <div className="mx-1 h-5 w-px bg-slate-200" />;
}

function GmailActionButton({ active, children, danger, disabled, label, onClick }: { active?: boolean; children: React.ReactNode; danger?: boolean; disabled?: boolean; label: string; onClick?: () => void }) {
  return (
    <button type="button" title={label} aria-label={label} disabled={disabled} onClick={onClick}
      className={["flex h-9 w-9 items-center justify-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50", active ? "bg-blue-50 text-blue-700" : "", danger ? "text-slate-500 hover:bg-red-50 hover:text-red-600" : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"].join(" ")}>
      {children}
    </button>
  );
}
