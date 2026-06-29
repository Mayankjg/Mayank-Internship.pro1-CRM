"use client";

import React from "react";
import { useSignatureBuilderStore } from "./store";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FONTS, FONT_SIZES, LINE_HEIGHTS } from "./config";
import { Upload } from "lucide-react";
import { toast } from "sonner";

export function SignatureRootPropertiesPanel() {
  const { globalStyle, updateGlobalStyle, clearSignature } = useSignatureBuilderStore();

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 300 * 1024) { // 300KB
        toast.error("Image too large. Maximum size is 300KB.");
        return;
      }
      if (!file.type.startsWith("image/png")) {
        toast.warning("PNG recommended for best quality.");
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        updateGlobalStyle({ backgroundImageUrl: event.target?.result as string, backgroundColor: "image" });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="w-80 border-l bg-slate-50 flex flex-col h-full overflow-hidden relative">
      <div className="border-b bg-white p-4">
        <h3 className="font-semibold text-slate-800 capitalize">Signature</h3>
        <p className="text-xs text-slate-500 mt-1">Configure signature defaults</p>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar pb-24">
        <Accordion type="multiple" defaultValue={["text", "layout", "background", "alignment", "render"]} className="w-full">
          
          {/* TEXT */}
          <AccordionItem value="text" className="border-b-0 bg-white mb-2 rounded-md shadow-sm">
            <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-slate-50 text-sm font-medium text-slate-700 data-[state=open]:border-b">
              Text
            </AccordionTrigger>
            <AccordionContent className="p-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">Font Family:</label>
                <div className="flex gap-2">
                  <select 
                    className="flex-1 rounded-md border border-slate-300 p-1.5 text-sm bg-white"
                    value={globalStyle.fontFamily}
                    onChange={(e) => updateGlobalStyle({ fontFamily: e.target.value })}
                  >
                    {FONTS.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                  <button className="px-3 py-1 text-xs border border-slate-300 rounded-md bg-white hover:bg-slate-50 text-slate-700">
                    Manage
                  </button>
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">Font Size:</label>
                <div className="relative">
                  <select 
                    className="w-full appearance-none rounded-md border border-slate-300 p-1.5 pr-8 text-sm bg-white"
                    value={globalStyle.fontSize}
                    onChange={(e) => updateGlobalStyle({ fontSize: Number(e.target.value) })}
                  >
                    {FONT_SIZES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <span className="absolute right-2 top-1.5 text-xs text-slate-400 pointer-events-none">pt &or;</span>
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">Text Color:</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    className="flex-1 rounded-md border border-slate-300 p-1.5 text-sm bg-white"
                    value={globalStyle.color}
                    onChange={(e) => updateGlobalStyle({ color: e.target.value })}
                  />
                  <input
                    type="color"
                    className="h-8 w-8 rounded cursor-pointer border-0 p-0"
                    value={globalStyle.color}
                    onChange={(e) => updateGlobalStyle({ color: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">Line Height:</label>
                <div className="relative">
                  <select 
                    className="w-full appearance-none rounded-md border border-slate-300 p-1.5 pr-8 text-sm bg-white"
                    value={globalStyle.lineHeight}
                    onChange={(e) => updateGlobalStyle({ lineHeight: e.target.value })}
                  >
                    <option value="normal">normal</option>
                    {LINE_HEIGHTS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <span className="absolute right-2 top-1.5 text-xs text-slate-400 pointer-events-none">pt &or;</span>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* LAYOUT DIRECTION */}
          <AccordionItem value="layout" className="border-b-0 bg-white mb-2 rounded-md shadow-sm">
            <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-slate-50 text-sm font-medium text-slate-700 data-[state=open]:border-b">
              Layout Direction
            </AccordionTrigger>
            <AccordionContent className="p-4 space-y-3">
              <p className="text-xs text-slate-500 leading-relaxed">
                Enable right-to-left layout for text and design elements in signatures with languages like Arabic or Hebrew.
              </p>
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input 
                  type="checkbox" 
                  className="rounded border-slate-300 text-blue-600"
                  checked={globalStyle.rtl}
                  onChange={(e) => updateGlobalStyle({ rtl: e.target.checked })}
                />
                Footer Right-to-Left
              </label>
            </AccordionContent>
          </AccordionItem>

          {/* BACKGROUND */}
          <AccordionItem value="background" className="border-b-0 bg-white mb-2 rounded-md shadow-sm">
            <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-slate-50 text-sm font-medium text-slate-700 data-[state=open]:border-b">
              Background
            </AccordionTrigger>
            <AccordionContent className="p-4 space-y-3">
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input 
                  type="radio" 
                  name="bgType" 
                  className="text-blue-600"
                  checked={globalStyle.backgroundColor === "transparent" && !globalStyle.backgroundImageUrl}
                  onChange={() => updateGlobalStyle({ backgroundColor: "transparent", backgroundImageUrl: "" })}
                />
                None
              </label>
              
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input 
                    type="radio" 
                    name="bgType" 
                    className="text-blue-600"
                    checked={globalStyle.backgroundColor !== "transparent" && globalStyle.backgroundColor !== "image"}
                    onChange={() => updateGlobalStyle({ backgroundColor: "#ffffff", backgroundImageUrl: "" })}
                  />
                  Color:
                </label>
                {globalStyle.backgroundColor !== "transparent" && globalStyle.backgroundColor !== "image" && (
                  <div className="pl-6 flex gap-2">
                    <input
                      type="text"
                      className="flex-1 rounded-md border border-slate-300 p-1.5 text-sm bg-white"
                      value={globalStyle.backgroundColor}
                      onChange={(e) => updateGlobalStyle({ backgroundColor: e.target.value })}
                    />
                    <input
                      type="color"
                      className="h-8 w-8 rounded cursor-pointer border-0 p-0"
                      value={globalStyle.backgroundColor}
                      onChange={(e) => updateGlobalStyle({ backgroundColor: e.target.value })}
                    />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input 
                    type="radio" 
                    name="bgType" 
                    className="text-blue-600"
                    checked={globalStyle.backgroundColor === "image"}
                    onChange={() => updateGlobalStyle({ backgroundColor: "image" })}
                  />
                  Image:
                </label>
                {globalStyle.backgroundColor === "image" && (
                  <div className="pl-6 space-y-3">
                    <p className="text-[11px] text-slate-500 leading-tight">
                      Add an image directly from your computer (PNG recommended for best quality). This will be saved only in this signature, not in your Brand Kit.<br/>
                      Upload image files as PNG for best image quality.
                    </p>
                    {globalStyle.backgroundImageUrl ? (
                      <div className="relative inline-block border border-slate-200 rounded p-1">
                        <img src={globalStyle.backgroundImageUrl} alt="Background" className="h-16 object-contain" />
                        <button 
                          onClick={() => updateGlobalStyle({ backgroundImageUrl: "", backgroundColor: "transparent" })}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                        >
                          &times;
                        </button>
                      </div>
                    ) : (
                      <div className="relative">
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          onChange={handleImageUpload}
                        />
                        <button className="flex items-center gap-2 bg-[#1b254b] hover:bg-[#111a3a] text-white px-4 py-2 rounded-full text-xs font-semibold">
                          Upload Image
                        </button>
                      </div>
                    )}
                    <p className="text-[10px] text-slate-400">Maximum Size: 2048x2048px | 300KB</p>
                  </div>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* ALIGNMENT */}
          <AccordionItem value="alignment" className="border-b-0 bg-white mb-2 rounded-md shadow-sm">
            <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-slate-50 text-sm font-medium text-slate-700 data-[state=open]:border-b">
              Alignment
            </AccordionTrigger>
            <AccordionContent className="p-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">Horizontal:</label>
                <div className="flex border border-slate-300 rounded-md overflow-hidden">
                  {["Left", "Center", "Right", "Stretch"].map((align) => (
                    <button
                      key={align}
                      onClick={() => updateGlobalStyle({ horizontalAlign: align as any })}
                      className={`flex-1 py-1.5 text-[11px] font-medium border-r border-slate-300 last:border-r-0 ${globalStyle.horizontalAlign === align ? 'bg-[#1b254b] text-white' : 'bg-white text-slate-700 hover:bg-slate-50'}`}
                    >
                      {align}
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">Text:</label>
                <div className="flex border border-slate-300 rounded-md overflow-hidden">
                  {["Left", "Center", "Right", "Justify", "Inherit"].map((align) => (
                    <button
                      key={align}
                      onClick={() => updateGlobalStyle({ textAlign: align as any })}
                      className={`flex-1 py-1.5 text-[11px] font-medium border-r border-slate-300 last:border-r-0 ${globalStyle.textAlign === align ? 'bg-[#1b254b] text-white' : 'bg-white text-slate-700 hover:bg-slate-50'}`}
                    >
                      {align}
                    </button>
                  ))}
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
          
          {/* RENDER */}
          <AccordionItem value="render" className="border-b-0 bg-white mb-2 rounded-md shadow-sm">
            <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-slate-50 text-sm font-medium text-slate-700 data-[state=open]:border-b">
              Render
            </AccordionTrigger>
            <AccordionContent className="p-4 space-y-3 text-sm text-slate-500">
              {/* Optional render settings could go here */}
              Render configuration options.
            </AccordionContent>
          </AccordionItem>

        </Accordion>
      </div>

      <div className="absolute bottom-0 w-80 p-4 bg-white border-t border-slate-200 z-10">
        <button
          onClick={() => {
            if (confirm("Are you sure you want to clear the entire signature?")) {
              clearSignature();
            }
          }}
          className="w-full py-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 rounded-full text-sm font-semibold transition-colors shadow-sm flex items-center justify-center gap-2"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
