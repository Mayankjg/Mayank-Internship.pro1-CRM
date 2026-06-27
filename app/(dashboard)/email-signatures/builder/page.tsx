import React from "react";
import { SignatureBuilder } from "@/components/signature-builder/SignatureBuilder";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function SignatureBuilderPage() {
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
          <button className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
            Save Design
          </button>
        </div>
      </div>
      
      <div className="flex-1 p-6">
        <SignatureBuilder />
      </div>
    </div>
  );
}
