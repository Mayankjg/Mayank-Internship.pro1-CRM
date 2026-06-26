"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from "react";
import type { Editor } from "@tiptap/react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";

import { Extension } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import UnderlineExtension from "@tiptap/extension-underline";
import LinkExtension from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { TextStyle } from "@tiptap/extension-text-style";
import Color from "@tiptap/extension-color";
import Highlight from "@tiptap/extension-highlight";
import TextAlign from "@tiptap/extension-text-align";
import ImageExtension from "@tiptap/extension-image";
import { format } from "date-fns";
import { AlignCenter, AlignLeft, AlignRight, BoldIcon, Check, ChevronDown, Edit3, FileSignature, ItalicIcon, LinkIcon, ListIcon, ListOrderedIcon, ImageIcon, LetterText, Mail, Maximize2, Minimize2, MoreVertical, Paperclip, Quote, RedoIcon, RefreshCw, RemoveFormatting, Search, Send, Smile, StrikethroughIcon, Trash2, UnderlineIcon, UndoIcon, X } from "lucide-react";
import { toast } from "sonner";
import { useEmails, useSendEmail } from "@/hooks/use-email";
import { useOrgStore } from "@/stores/org-store";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Pagination from "@/components/shared/pagination";
import { EmptyState, NoResultsState } from "@/components/shared/empty-state";
import type { ListEmailsParams, UIEmail } from "@/types";

type FontSizeValue = "12px" | "14px" | "18px" | "28px";
type TextAlignValue = "left" | "center" | "right";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    fontSize: {
      setFontSize: (fontSize: string) => ReturnType;
      unsetFontSize: () => ReturnType;
    };
  }
}
const FONT_SIZES: Array<{ label: string; value: FontSizeValue; previewClass: string }> = [
  { label: "Small", value: "12px", previewClass: "text-xs" },
  { label: "Normal", value: "14px", previewClass: "text-base" },
  { label: "Large", value: "18px", previewClass: "text-xl" },
  { label: "Huge", value: "28px", previewClass: "text-4xl" },
];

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

type ComposeErrors = Partial<Record<"to" | "cc" | "bcc" | "subject" | "body", string>>;

function parseEmailList(value: string): string[] {
  return value
    .split(/[;,]/)
    .map((email) => email.trim())
    .filter(Boolean);
}

function findInvalidEmail(value: string): string | null {
  const addresses = parseEmailList(value);
  return addresses.find((email) => !EMAIL_REGEX.test(email)) ?? null;
}

function getStatusVariant(status: string): "green" | "red" | "amber" | "gray" {
  switch (status.toLowerCase()) {
    case "sent":
      return "green";
    case "failed":
      return "red";
    case "pending":
      return "amber";
    default:
      return "gray";
  }
}

function formatEmailDate(value: string | null): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return format(date, "dd MMM yyyy, hh:mm a");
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
function buildPlainTextSignature({
  name,
  email,
  organizationName,
}: {
  name?: string | null;
  email?: string | null;
  organizationName?: string | null;
}): string {
  const lines = ["Regards,", name, organizationName, email].filter(Boolean);
  return lines.join("\n");
}

export function EmailModuleContainer() {
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const user = useAuthStore((state) => state.user);
  const orgId = activeOrg?.id || "";
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [isComposeMinimized, setIsComposeMinimized] = useState(false);
  const [to, setTo] = useState("");
  const [cc, setCc] = useState("");
  const [bcc, setBcc] = useState("");
  const [isCcBccOpen, setIsCcBccOpen] = useState(false);
  const [isFormattingOpen, setIsFormattingOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [bodyHtml, setBodyHtml] = useState("");
  const [errors, setErrors] = useState<ComposeErrors>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);
  const [attachments, setAttachments] = useState<File[]>([]);
  const attachmentInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      UnderlineExtension,
      LinkExtension.configure({ openOnClick: false }),
      Placeholder.configure({ placeholder: "Write your email message here..." }),
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      FontSizeExtension,
      TextAlign.configure({ types: ["paragraph", "heading"] }),
      ImageExtension.configure({ inline: false, allowBase64: true }),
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

  const listParams = useMemo<ListEmailsParams>(() => {
    const params: ListEmailsParams = { page: currentPage, limit: itemsPerPage };
    if (searchQuery.trim()) params.search = searchQuery.trim();
    return params;
  }, [currentPage, itemsPerPage, searchQuery]);

  const emailsQuery = useEmails(orgId, listParams);
  const sendEmail = useSendEmail(orgId);
  const emails = emailsQuery.data?.emails ?? [];
  const pagination = emailsQuery.data?.pagination;
  const totalItems = pagination?.total ?? emails.length;
  const totalPages = pagination?.total_pages ?? 1;
  const hasComposeContent = Boolean(to.trim() || cc.trim() || bcc.trim() || subject.trim() || body.trim() || attachments.length > 0);

  const validate = () => {
    const nextErrors: ComposeErrors = {};
    const invalidTo = findInvalidEmail(to);
    const invalidCc = findInvalidEmail(cc);
    const invalidBcc = findInvalidEmail(bcc);

    if (parseEmailList(to).length === 0) nextErrors.to = "Add at least one recipient.";
    else if (invalidTo) nextErrors.to = `Invalid email: ${invalidTo}`;

    if (invalidCc) nextErrors.cc = `Invalid email: ${invalidCc}`;
    if (invalidBcc) nextErrors.bcc = `Invalid email: ${invalidBcc}`;
    if (!subject.trim()) nextErrors.subject = "Subject is required.";
    if (!body.trim()) nextErrors.body = "Message body is required.";

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const resetCompose = () => {
    setTo("");
    setCc("");
    setBcc("");
    setIsCcBccOpen(false);
    setIsFormattingOpen(false);
    setSubject("");
    setBody("");
    setBodyHtml("");
    setAttachments([]);
    if (attachmentInputRef.current) attachmentInputRef.current.value = "";
    if (imageInputRef.current) imageInputRef.current.value = "";
    editor?.commands.clearContent();
    setErrors({});
  };

  const openCompose = () => {
    setIsComposeOpen(true);
    setIsComposeMinimized(false);
  };

  const closeCompose = () => {
    if (hasComposeContent && !window.confirm("Discard this message?")) return;
    resetCompose();
    setIsComposeOpen(false);
  };

  const toggleComposeMinimized = () => {
    setIsComposeMinimized((current) => !current);
    setErrors({});
  };

  const insertSignature = () => {
    const signature = buildPlainTextSignature({
      name: user?.name,
      email: user?.email,
      organizationName: activeOrg?.name,
    });

    if (!signature) {
      toast.error("No signature details found for this account.");
      return;
    }

    editor?.chain().focus().insertContent(plainTextToHtml(signature)).run();
  };

  const handleAttachmentChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;
    setAttachments((current) => [...current, ...files]);
    toast.info("Attachments selected. Backend attachment delivery is not wired yet.");
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []).filter((file) => file.type.startsWith("image/"));
    if (!files.length) return;

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result !== "string") return;
        editor?.chain().focus().setImage({ src: reader.result, alt: file.name }).run();
      };
      reader.readAsDataURL(file);
    });

    event.target.value = "";
  };

  const removeAttachment = (index: number) => {
    setAttachments((current) => current.filter((_, fileIndex) => fileIndex !== index));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!orgId) {
      toast.error("Select an organization before sending email.");
      return;
    }
    if (!validate()) return;

    try {
      if (attachments.length > 0) {
        toast.error("Remove attachments before sending. The mail API does not accept attachments yet.");
        return;
      }

      await sendEmail.mutateAsync({
        to: parseEmailList(to),
        cc: parseEmailList(cc),
        bcc: parseEmailList(bcc),
        subject: subject.trim(),
        body: body.trim(),
        html: bodyHtml,
      });
      resetCompose();
      setIsComposeOpen(false);
    } catch {
      // Hook shows the user-facing error.
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleItemsPerPageChange = (items: number) => {
    setItemsPerPage(items);
    setCurrentPage(1);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Mail className="h-6 w-6 text-gray-900" />
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">Emails</h1>
          </div>
          <p className="mt-1 text-gray-500">Compose messages and review emails sent from the CRM.</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={openCompose}>
            <Edit3 className="h-4 w-4" />
            Compose
          </Button>
          <Button variant="outline" onClick={() => emailsQuery.refetch()} disabled={emailsQuery.isFetching}>
            <RefreshCw className={emailsQuery.isFetching ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
            Refresh
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Sent Emails</h2>
            <p className="text-sm text-slate-500">Latest manual emails sent through the CRM.</p>
          </div>
          <div className="relative w-full sm:w-[320px]">
            <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={searchQuery}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="Search subject or recipient"
              className="pl-8"
            />
          </div>
        </div>

        <EmailTable
          emails={emails}
          isLoading={emailsQuery.isLoading || emailsQuery.isFetching}
          searchQuery={searchQuery}
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={handleItemsPerPageChange}
          onCompose={openCompose}
        />
      </div>

      {isComposeOpen && (
        <form
          onSubmit={handleSubmit}
          className={isComposeMinimized
            ? "fixed inset-x-3 bottom-3 z-50 flex overflow-hidden rounded-t-lg border border-slate-300 bg-white shadow-2xl sm:left-auto sm:right-6 sm:w-[360px]"
            : "fixed inset-x-3 bottom-3 z-50 flex max-h-[calc(100vh-1.5rem)] flex-col overflow-hidden rounded-t-lg border border-slate-300 bg-white shadow-2xl sm:left-auto sm:right-6 sm:w-[640px]"
          }
        >
          <div className="flex h-11 items-center justify-between bg-slate-800 px-4 text-white">
            <h2 className="text-sm font-semibold">New Message</h2>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={toggleComposeMinimized}
                className="text-white hover:bg-white/10 hover:text-white"
                aria-label={isComposeMinimized ? "Restore compose window" : "Minimize compose window"}
              >
                {isComposeMinimized ? <Maximize2 className="h-4 w-4" /> : <Minimize2 className="h-4 w-4" />}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={closeCompose}
                className="text-white hover:bg-white/10 hover:text-white"
                aria-label="Close compose window"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {!isComposeMinimized && (
            <>
              <div className="flex-1 overflow-y-auto px-4 py-2">
            <ComposeLine label="To" error={errors.to}>
              <Input
                type="text"
                value={to}
                onChange={(event) => setTo(event.target.value)}
                placeholder="customer@example.com"
                aria-invalid={Boolean(errors.to)}
                className="h-9 rounded-none border-0 px-0 shadow-none focus-visible:ring-0"
              />
            </ComposeLine>

            <div className="border-b border-slate-200 py-1">
              <div className="flex items-center justify-between gap-3">
                <Label className="w-14 shrink-0 text-xs font-medium text-slate-500">More</Label>
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsCcBccOpen((current) => !current)}
                    className="h-8 px-2 text-xs text-slate-600"
                  >
                    {isCcBccOpen ? "Hide CC/BCC" : "Add CC/BCC"}
                  </Button>
                </div>
              </div>
            </div>

            {isCcBccOpen && (
              <div className="grid gap-0 sm:grid-cols-2 sm:gap-4">
                <ComposeLine label="CC" error={errors.cc}>
                  <Input
                    type="text"
                    value={cc}
                    onChange={(event) => setCc(event.target.value)}
                    placeholder="manager@example.com"
                    aria-invalid={Boolean(errors.cc)}
                    className="h-9 rounded-none border-0 px-0 shadow-none focus-visible:ring-0"
                  />
                </ComposeLine>

                <ComposeLine label="BCC" error={errors.bcc}>
                  <Input
                    type="text"
                    value={bcc}
                    onChange={(event) => setBcc(event.target.value)}
                    placeholder="archive@example.com"
                    aria-invalid={Boolean(errors.bcc)}
                    className="h-9 rounded-none border-0 px-0 shadow-none focus-visible:ring-0"
                  />
                </ComposeLine>
              </div>
            )}

            <ComposeLine label="Subject" error={errors.subject}>
              <Input
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                placeholder="Subject"
                aria-invalid={Boolean(errors.subject)}
                className="h-9 rounded-none border-0 px-0 shadow-none focus-visible:ring-0"
              />
            </ComposeLine>

            <div className="flex flex-1 flex-col pt-3">
              <div
                className="email-rich-editor min-h-[380px] flex-1 border-0 px-0 shadow-none [&_.ProseMirror]:[font-weight:400] [&_.ProseMirror]:text-slate-950 [&_.ProseMirror_b]:[font-weight:900] [&_.ProseMirror_strong]:[font-weight:900] [&_.ProseMirror_p]:my-2 [&_.ProseMirror_ul]:my-2 [&_.ProseMirror_ul]:ml-5 [&_.ProseMirror_ul]:list-disc [&_.ProseMirror_ol]:my-2 [&_.ProseMirror_ol]:ml-5 [&_.ProseMirror_ol]:list-decimal [&_.ProseMirror_a]:text-blue-600 [&_.ProseMirror_a]:underline [&_.ProseMirror.is-editor-empty:first-child::before]:pointer-events-none [&_.ProseMirror.is-editor-empty:first-child::before]:float-left [&_.ProseMirror.is-editor-empty:first-child::before]:h-0 [&_.ProseMirror.is-editor-empty:first-child::before]:text-slate-400 [&_.ProseMirror.is-editor-empty:first-child::before]:content-[attr(data-placeholder)]"
                aria-invalid={Boolean(errors.body)}
              >
                <EditorContent editor={editor} />
              </div>
              {errors.body && <p className="mt-1 text-xs text-red-600">{errors.body}</p>}
            </div>
          </div>

              <div className="border-t bg-white px-4 py-3">
                <input
                  ref={attachmentInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={handleAttachmentChange}
                />
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleImageChange}
                />
                {isFormattingOpen && <RichTextToolbar editor={editor} />}
                {attachments.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {attachments.map((file, index) => (
                      <span key={`${file.name}-${file.size}-${index}`} className="inline-flex max-w-[220px] items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-600">
                        <Paperclip className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{file.name}</span>
                        <button type="button" aria-label={`Remove ${file.name}`} className="text-slate-400 hover:text-red-600" onClick={() => removeAttachment(index)}>
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <Button type="submit" disabled={sendEmail.isSending} className="h-10 rounded-full px-5">
                      <Send className="h-4 w-4" />
                      {sendEmail.isSending ? "Sending..." : "Send"}
                    </Button>
                    <GmailActionButton label="Formatting options" active={isFormattingOpen} onClick={() => setIsFormattingOpen((current) => !current)}>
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
                    <GmailActionButton label="Insert image" onClick={() => imageInputRef.current?.click()}>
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
                    <GmailActionButton label="Discard draft" onClick={resetCompose} disabled={sendEmail.isSending} danger>
                      <Trash2 className="h-4 w-4" />
                    </GmailActionButton>
                  </div>
                </div>
              </div>
            </>
          )}
        </form>
      )}
    </div>
  );
}

function ComposeLine({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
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

function EmailTable({
  emails,
  isLoading,
  searchQuery,
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  onCompose,
}: {
  emails: UIEmail[];
  isLoading: boolean;
  searchQuery: string;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (items: number) => void;
  onCompose: () => void;
}) {
  if (!isLoading && emails.length === 0 && !searchQuery) {
    return (
      <EmptyState
        icon={Mail}
        title="No emails sent yet"
        description="Send your first manual CRM email using the compose button."
        actionLabel="Compose Email"
        onAction={onCompose}
      />
    );
  }

  if (!isLoading && emails.length === 0 && searchQuery) {
    return <NoResultsState searchQuery={searchQuery} entityName="emails" />;
  }

  return (
    <div className="overflow-hidden border border-[#e2e6f0] bg-white shadow-sm">
      <div className="data-table-container">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-center">Subject</TableHead>
              <TableHead className="text-center">To</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-center">Sent At</TableHead>
              <TableHead className="text-center">Failure Reason</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <EmailTableSkeleton />
            ) : (
              emails.map((email) => <EmailTableRow key={email.id} email={email} />)
            )}
          </TableBody>
        </Table>
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        itemsPerPage={itemsPerPage}
        onPageChange={onPageChange}
        onItemsPerPageChange={onItemsPerPageChange}
      />
    </div>
  );
}

function EmailTableRow({ email }: { email: UIEmail }) {
  return (
    <TableRow>
      <TableCell className="max-w-[340px]">
        <div className="truncate text-sm font-medium text-slate-900">{email.subject || "(No subject)"}</div>
        {email.body && <div className="mt-1 line-clamp-1 text-xs text-slate-500">{email.body}</div>}
      </TableCell>
      <TableCell className="max-w-[280px] text-center text-sm text-slate-600">
        <span className="line-clamp-2">{email.to.join(", ") || "-"}</span>
      </TableCell>
      <TableCell className="text-center">
        <Badge variant={getStatusVariant(email.status)}>{email.status}</Badge>
      </TableCell>
      <TableCell className="text-center text-sm text-slate-600">
        {formatEmailDate(email.sent_at ?? email.created_at)}
      </TableCell>
      <TableCell className="max-w-[260px] text-center text-sm text-slate-600">
        <span className="line-clamp-2">{email.failure_reason || "-"}</span>
      </TableCell>
    </TableRow>
  );
}

function EmailTableSkeleton() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, index) => (
        <TableRow key={index}>
          <TableCell><Skeleton className="h-8 w-64" /></TableCell>
          <TableCell><Skeleton className="mx-auto h-8 w-48" /></TableCell>
          <TableCell><Skeleton className="mx-auto h-6 w-20" /></TableCell>
          <TableCell><Skeleton className="mx-auto h-8 w-36" /></TableCell>
          <TableCell><Skeleton className="mx-auto h-8 w-40" /></TableCell>
        </TableRow>
      ))}
    </>
  );
}
type RichEditorState = {
  isBold: boolean;
  isItalic: boolean;
  isUnderline: boolean;
  isStrike: boolean;
  fontSize: FontSizeValue;
  textAlign: TextAlignValue;
  textColor: string;
  backgroundColor: string;
  isBulletList: boolean;
  isOrderedList: boolean;
  isBlockquote: boolean;
  isLink: boolean;
  canUndo: boolean;
  canRedo: boolean;
};
function LinkPopover({
  editor,
  children,
}: {
  editor: Editor;
  children: React.ReactNode;
}) {
  const [linkUrl, setLinkUrl] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const handleSetLink = () => {
    const trimmed = linkUrl.trim();
    if (trimmed) {
      const href = trimmed.startsWith("http") ? trimmed : `https://${trimmed}`;
      editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
    } else {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    }

    setIsOpen(false);
    setLinkUrl("");
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent align="start" className="w-80 p-4">
        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-medium text-slate-900">Insert Link</h3>
          <Input
            type="url"
            value={linkUrl}
            onChange={(event) => setLinkUrl(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") handleSetLink();
            }}
            placeholder="https://example.com"
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button type="button" size="sm" onClick={handleSetLink}>
              Save
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function RichTextToolbar({
  editor,
}: {
  editor: Editor | null;
}) {
  if (!editor) return null;

  const editorState = useEditorState<RichEditorState>({
    editor,
    selector: ({ editor }) => ({
      isBold: editor.isActive("bold"),
      isItalic: editor.isActive("italic"),
      isUnderline: editor.isActive("underline"),
      isStrike: editor.isActive("strike"),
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

function getEditorFontSize(editor: Editor): FontSizeValue {
  const fontSize = editor.getAttributes("textStyle").fontSize as string | undefined;
  return FONT_SIZES.some((size) => size.value === fontSize) ? (fontSize as FontSizeValue) : "14px";
}

function getEditorTextAlign(editor: Editor): TextAlignValue {
  if (editor.isActive({ textAlign: "center" })) return "center";
  if (editor.isActive({ textAlign: "right" })) return "right";
  return "left";
}

function setEditorFontSize(editor: Editor, fontSize: FontSizeValue) {
  editor.chain().focus().setFontSize(fontSize).run();
}

function insertLinkFromBottom(editor: Editor | null) {
  if (!editor) return;
  const value = window.prompt("Enter link URL");
  const trimmed = value?.trim();
  if (!trimmed) return;
  const href = trimmed.startsWith("http") ? trimmed : `https://${trimmed}`;
  editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
}

function InlineEditorControls({
  editor,
  editorState,
}: {
  editor: Editor;
  editorState: RichEditorState;
}) {
  return (
    <>
      <FontSizeDropdown editor={editor} fontSize={editorState.fontSize} />
      <ToolbarDivider />
      <ToggleButton label="Bold" pressed={editorState.isBold} onPressedChange={() => editor.chain().focus().toggleBold().run()}>
        <BoldIcon className="h-4 w-4" />
      </ToggleButton>
      <ToggleButton label="Italic" pressed={editorState.isItalic} onPressedChange={() => editor.chain().focus().toggleItalic().run()}>
        <ItalicIcon className="h-4 w-4" />
      </ToggleButton>
      <ToggleButton label="Underline" pressed={editorState.isUnderline} onPressedChange={() => editor.chain().focus().toggleUnderline().run()}>
        <UnderlineIcon className="h-4 w-4" />
      </ToggleButton>
      <TextColorPopover
        editor={editor}
        textColor={editorState.textColor}
        backgroundColor={editorState.backgroundColor}
      />
      <ToolbarDivider />
      <AlignmentDropdown editor={editor} align={editorState.textAlign} />
      <ToggleButton label="Bullet list" pressed={editorState.isBulletList} onPressedChange={() => editor.chain().focus().toggleBulletList().run()}>
        <ListIcon className="h-4 w-4" />
      </ToggleButton>
      <ToggleButton label="Numbered list" pressed={editorState.isOrderedList} onPressedChange={() => editor.chain().focus().toggleOrderedList().run()}>
        <ListOrderedIcon className="h-4 w-4" />
      </ToggleButton>
      <MoreFormattingDropdown editor={editor} editorState={editorState} />
    </>
  );
}

function FontSizeDropdown({ editor, fontSize }: { editor: Editor; fontSize: FontSizeValue }) {
  const [selectedSize, setSelectedSize] = useState<FontSizeValue>(fontSize);

  useEffect(() => {
    setSelectedSize(fontSize);
  }, [fontSize]);

  const handleSelectSize = (nextSize: FontSizeValue) => {
    setSelectedSize(nextSize);
    setEditorFontSize(editor, nextSize);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" title="Font size" aria-label="Font size" className="flex h-8 items-center gap-1 rounded px-2 text-slate-700 hover:bg-slate-200 data-[state=open]:bg-blue-100 data-[state=open]:text-blue-800">
          <LetterText className="h-4 w-4" />
          <ChevronDown className="h-3 w-3" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48 rounded-md border border-slate-200 bg-white p-2 shadow-lg">
        {FONT_SIZES.map((size) => (
          <DropdownMenuItem
            key={size.value}
            onSelect={() => handleSelectSize(size.value)}
            className="flex cursor-pointer items-center gap-3 rounded px-3 py-2 text-slate-800"
          >
            <span className="flex h-5 w-5 items-center justify-center">
              {selectedSize === size.value && <Check className="h-4 w-4" />}
            </span>
            <span className={size.previewClass}>{size.label}</span>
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
  const activeIcon = alignments.find((item) => item.value === align)?.icon ?? <AlignLeft className="h-4 w-4" />;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" title="Align" aria-label="Align" className="flex h-8 items-center gap-1 rounded px-2 text-slate-700 hover:bg-slate-200 data-[state=open]:bg-blue-100 data-[state=open]:text-blue-800">
          {activeIcon}
          <ChevronDown className="h-3 w-3" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-16 rounded-md border border-slate-200 bg-white p-1 shadow-lg">
        {alignments.map((item) => (
          <DropdownMenuItem
            key={item.value}
            title={item.label}
            aria-label={item.label}
            onSelect={() => editor.chain().focus().setTextAlign(item.value).run()}
            className={[
              "flex h-9 cursor-pointer items-center justify-center rounded text-slate-700",
              align === item.value ? "bg-blue-100 text-blue-800" : "",
            ].join(" ")}
          >
            {item.icon}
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
        <button type="button" title="More formatting options" aria-label="More formatting options" className="flex h-8 items-center gap-1 rounded px-2 text-slate-700 hover:bg-slate-200 data-[state=open]:bg-blue-100 data-[state=open]:text-blue-800">
          <ChevronDown className="h-4 w-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-14 rounded-md border border-slate-200 bg-white p-1 shadow-lg">
        <DropdownMenuItem title="Clear formatting" aria-label="Clear formatting" onSelect={() => editor.chain().focus().clearNodes().unsetAllMarks().run()} className="flex h-9 cursor-pointer items-center justify-center rounded text-slate-700">
          <RemoveFormatting className="h-4 w-4" />
        </DropdownMenuItem>
        <DropdownMenuItem title="Strikethrough" aria-label="Strikethrough" onSelect={() => editor.chain().focus().toggleStrike().run()} className={["flex h-9 cursor-pointer items-center justify-center rounded text-slate-700", editorState.isStrike ? "bg-blue-100 text-blue-800" : ""].join(" ")}>
          <StrikethroughIcon className="h-4 w-4" />
        </DropdownMenuItem>
        <DropdownMenuItem title="Quote" aria-label="Quote" onSelect={() => editor.chain().focus().toggleBlockquote().run()} className={["flex h-9 cursor-pointer items-center justify-center rounded text-slate-700", editorState.isBlockquote ? "bg-blue-100 text-blue-800" : ""].join(" ")}>
          <Quote className="h-4 w-4" />
        </DropdownMenuItem>

      </DropdownMenuContent>
    </DropdownMenu>
  );
}
function TextColorPopover({
  editor,
  textColor,
  backgroundColor,
}: {
  editor: Editor;
  textColor: string;
  backgroundColor: string;
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          title="Text colour"
          aria-label="Text colour"
          className="flex h-7 min-w-7 items-center justify-center gap-1 rounded px-2 text-slate-700 hover:bg-slate-200"
        >
          <span className="relative text-sm font-semibold leading-none">
            A
            <span className="absolute -bottom-1 left-0 h-0.5 w-full rounded" style={{ backgroundColor: textColor }} />
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[400px] p-4">
        <div className="grid grid-cols-2 gap-5">
          <ColorPalette
            title="Background colour"
            colors={["transparent", ...GMAIL_COLORS]}
            activeColor={backgroundColor}
            onSelect={(nextColor) => {
              if (nextColor === "transparent") {
                editor.chain().focus().unsetHighlight().run();
                return;
              }

              editor.chain().focus().toggleHighlight({ color: nextColor }).run();
            }}
          />
          <ColorPalette
            title="Text colour"
            colors={GMAIL_COLORS}
            activeColor={textColor}
            onSelect={(nextColor) => editor.chain().focus().setColor(nextColor).run()}
          />
        </div>
        <div className="mt-3 flex justify-end gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().unsetHighlight().run()}>
            Reset background
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => editor.chain().focus().unsetColor().run()}>
            Reset text
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function ColorPalette({
  title,
  colors,
  activeColor,
  onSelect,
}: {
  title: string;
  colors: string[];
  activeColor: string;
  onSelect: (color: string) => void;
}) {
  return (
    <div>
      <div className="mb-2 text-sm font-medium text-slate-700">{title}</div>
      <div className="grid grid-cols-8 gap-1">
        {colors.map((color) => {
          const isTransparent = color === "transparent";
          const isActive = color.toLowerCase() === activeColor.toLowerCase();

          return (
            <button
              key={`${title}-${color}`}
              type="button"
              title={isTransparent ? "No colour" : color}
              aria-label={isTransparent ? `Clear ${title}` : `Set ${title} ${color}`}
              onClick={() => onSelect(color)}
              className={[
                "h-5 w-5 border transition-transform hover:scale-110",
                isActive ? "border-slate-950 ring-1 ring-slate-950" : "border-slate-200",
                isTransparent ? "bg-white" : "",
              ].join(" ")}
              style={
                isTransparent
                  ? {
                      backgroundImage:
                        "linear-gradient(45deg, #e2e8f0 25%, transparent 25%), linear-gradient(-45deg, #e2e8f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e2e8f0 75%), linear-gradient(-45deg, transparent 75%, #e2e8f0 75%)",
                      backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0",
                      backgroundSize: "20px 20px",
                    }
                  : { backgroundColor: color }
              }
            />
          );
        })}
      </div>
    </div>
  );
}
function ToggleButton({
  label,
  pressed,
  children,
  onPressedChange,
}: {
  label: string;
  pressed: boolean;
  children: React.ReactNode;
  onPressedChange: () => void;
}) {
  return (
    <Toggle
      size="sm"
      pressed={pressed}
      onPressedChange={onPressedChange}
      aria-label={label}
      title={label}
      className={pressed ? "bg-blue-100 text-blue-800 hover:bg-blue-100" : "text-slate-700"}
    >
      {children}
    </Toggle>
  );
}

function ToolbarButton({
  disabled,
  label,
  children,
  onClick,
}: {
  disabled?: boolean;
  label: string;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={[
        "flex h-8 w-8 items-center justify-center rounded text-slate-600 transition-colors hover:bg-slate-100",
        disabled ? "cursor-not-allowed opacity-40 hover:bg-transparent" : "",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

function ToolbarDivider() {
  return <div className="mx-1 h-5 w-px bg-slate-200" />;
}
function GmailActionButton({
  active,
  children,
  danger,
  disabled,
  label,
  onClick,
}: {
  active?: boolean;
  children: React.ReactNode;
  danger?: boolean;
  disabled?: boolean;
  label: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={[
        "flex h-9 w-9 items-center justify-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        active ? "bg-blue-50 text-blue-700" : "",
        danger ? "text-slate-500 hover:bg-red-50 hover:text-red-600" : "text-slate-500 hover:bg-slate-100 hover:text-slate-900",
      ].join(" ")}
    >
      {children}
    </button>
  );
}






















