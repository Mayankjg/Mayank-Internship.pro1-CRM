"use client";

import React, { useState } from "react";
import { SignatureBuilder } from "@/components/signature-builder/SignatureBuilder";
import { useSignatureBuilderStore } from "@/components/signature-builder/store";
import { ArrowLeft, Code2, Copy, Check, X } from "lucide-react";
import Link from "next/link";

function PayloadModal({ onClose }: { onClose: () => void }) {
  const { blocks, globalStyle } = useSignatureBuilderStore();
  const [copied, setCopied] = useState(false);

  const payload = {
    name: "My Signature Design",
    globalStyle,
    blocks,
  };

  const json = JSON.stringify(payload, null, 2);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(json);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative z-10 flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b bg-slate-900 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/20">
              <Code2 size={16} className="text-blue-400" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">Payload Preview</h2>
              <p className="text-xs text-slate-400">This is the exact JSON that will be sent to the backend</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 rounded-lg bg-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-600"
            >
              {copied ? <Check size={13} className="text-green-400" /> : <Copy size={13} />}
              {copied ? "Copied!" : "Copy JSON"}
            </button>
            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-700 hover:text-white"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Stats bar */}
        <div className="flex items-center gap-6 border-b bg-slate-800 px-6 py-2">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">Blocks</span>
            <span className="rounded bg-blue-500/20 px-2 py-0.5 text-xs font-semibold text-blue-400">{blocks.length} root</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">Font</span>
            <span className="rounded bg-slate-700 px-2 py-0.5 text-xs font-medium text-slate-300">{globalStyle.fontFamily}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">Size</span>
            <span className="rounded bg-slate-700 px-2 py-0.5 text-xs font-medium text-slate-300">{globalStyle.fontSize}pt</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">RTL</span>
            <span className={`rounded px-2 py-0.5 text-xs font-medium ${globalStyle.rtl ? "bg-orange-500/20 text-orange-400" : "bg-green-500/20 text-green-400"}`}>
              {globalStyle.rtl ? "Yes" : "No"}
            </span>
          </div>
          <div className="ml-auto text-xs text-slate-500">
            {(new TextEncoder().encode(json).length / 1024).toFixed(1)} KB
          </div>
        </div>

        {/* JSON Viewer */}
        <div className="flex-1 overflow-auto bg-slate-950 p-6">
          <pre className="text-xs leading-6 text-slate-300">
            {json.split("\n").map((line, i) => {
              // Syntax highlight keys, strings, numbers, booleans
              const highlighted = line
                .replace(/"([^"]+)":/g, '<span class="text-sky-400">"$1"</span>:')
                .replace(/: "([^"]*)"/g, ': <span class="text-emerald-400">"$1"</span>')
                .replace(/: (\d+\.?\d*)/g, ': <span class="text-amber-400">$1</span>')
                .replace(/: (true|false|null)/g, ': <span class="text-purple-400">$1</span>');
              return (
                <div key={i} className="flex">
                  <span className="mr-4 w-10 shrink-0 select-none text-right text-slate-600">{i + 1}</span>
                  <span dangerouslySetInnerHTML={{ __html: highlighted }} />
                </div>
              );
            })}
          </pre>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t bg-slate-900 px-6 py-3">
          <p className="text-xs text-slate-500">
            POST <span className="text-slate-400">/api/v1/organizations/<span className="text-blue-400">:orgId</span>/email-signatures</span>
          </p>
          <button
            onClick={onClose}
            className="rounded-lg bg-slate-700 px-4 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-slate-600"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default function SignatureBuilderPage() {
  const [showPayload, setShowPayload] = useState(false);

  return (
    <div className="flex h-[calc(100vh-64px)] flex-col bg-slate-50">
      <div className="flex items-center justify-between border-b bg-white px-6 py-4">
        <div className="flex items-center gap-4">
          <Link href="/email-signatures" className="text-slate-500 hover:text-slate-800">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-slate-900">New Signature Design</h1>
            <p className="text-sm text-slate-500">Drag and drop components to build your signature.</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button className="rounded-md px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
            Cancel
          </button>
          {/* Preview Payload — temp test button */}
          <button
            onClick={() => setShowPayload(true)}
            className="flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Code2 size={15} />
            Preview JSON
          </button>
          <button className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
            Save Design
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <SignatureBuilder />
      </div>

      {showPayload && <PayloadModal onClose={() => setShowPayload(false)} />}
    </div>
  );
}
