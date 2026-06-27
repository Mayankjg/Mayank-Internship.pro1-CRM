"use client";

import React, { useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import { useSignatureBuilderStore } from "./store";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  readOnly?: boolean;
}

export function RichTextEditor({ value, onChange, readOnly = false }: RichTextEditorProps) {
  const { setActiveEditor } = useSignatureBuilderStore();

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false,
        bulletList: false,
        orderedList: false,
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-blue-500 underline cursor-pointer",
        },
      }),
      TextStyle,
      Color,
    ],
    content: value,
    editable: !readOnly,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: "focus:outline-none min-h-[16px] cursor-text",
      },
    },
  });

  // Keep editor content in sync if value changes externally (e.g. undo/redo)
  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value, false);
    }
  }, [value, editor]);

  // Register the active editor to the store so the Properties Panel can use it
  useEffect(() => {
    if (editor && !readOnly) {
      setActiveEditor(editor);
    } else if (readOnly) {
      setActiveEditor(null);
    }
    
    return () => {
      setActiveEditor(null);
    };
  }, [editor, readOnly, setActiveEditor]);

  if (!editor) {
    return null;
  }

  return <EditorContent editor={editor} />;
}
