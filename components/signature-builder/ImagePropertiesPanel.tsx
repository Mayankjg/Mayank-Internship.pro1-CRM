"use client";

import React, { useState } from "react";
import { useSignatureBuilderStore } from "./store";
import { SignatureBlock } from "./types";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { IMAGE_CONSTRAINTS } from "./config";
import { toast } from "sonner";
import { AlertCircle } from "lucide-react";

export function ImagePropertiesPanel({ selectedBlock }: { selectedBlock: SignatureBlock }) {
  const { updateBlockStyle, updateBlockContent, removeBlock } = useSignatureBuilderStore();
  const [activeSourceTab, setActiveSourceTab] = useState<"brand" | "linked" | "embedded">("linked");

  const style = selectedBlock.style;

  return (
    <div className="w-80 border-l bg-slate-50 flex flex-col h-full overflow-hidden relative">
      <div className="border-b bg-white p-4">
        <h3 className="font-semibold text-slate-800 capitalize">Image Properties</h3>
        <p className="text-xs text-slate-500 mt-1">Configure selected element</p>
      </div>
      
      <div className="flex-1 overflow-y-auto custom-scrollbar pb-24">
        <Accordion type="multiple" defaultValue={["source", "size"]} className="w-full">
          
          {/* IMAGE SOURCE */}
          <AccordionItem value="source" className="border-b-0 border-t">
            <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold uppercase tracking-wider text-slate-600 data-[state=open]:bg-slate-100">
              Image Source
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-4">
              <div className="space-y-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="imageSource"
                    checked={activeSourceTab === "brand"}
                    onChange={() => setActiveSourceTab("brand")}
                    className="text-blue-600 focus:ring-blue-500 border-slate-300"
                  />
                  <span className="text-sm text-slate-600">Brand Kit image</span>
                </label>
                
                {activeSourceTab === "brand" && (
                  <div className="text-xs text-slate-500 pl-6">
                    <p className="mb-2">Stored and reusable in every signature for consistency.</p>
                    <a href="#" className="text-blue-600 hover:underline flex items-center gap-1 font-medium">Upload or edit your brand images <span className="text-[10px]">↗</span></a>
                    <div className="mt-4 space-y-3">
                      <div className="border rounded p-3 bg-white">
                        <div className="font-medium text-slate-700 text-xs mb-1">Logo</div>
                        <div className="text-[11px] text-slate-400 leading-relaxed">Add your company logo in your Brand Kit and it will appear here automatically.</div>
                      </div>
                      <div className="border rounded p-3 bg-white">
                        <div className="font-medium text-slate-700 text-xs mb-1">Icon</div>
                        <div className="text-[11px] text-slate-400 leading-relaxed">Add your smaller graphic icon in your Brand Kit and it will appear here automatically.</div>
                      </div>
                      <div className="border rounded p-3 bg-white">
                        <div className="font-medium text-slate-700 text-xs mb-1">Banner</div>
                        <div className="text-[11px] text-slate-400 leading-relaxed">Add your larger graphic in your Brand Kit and it will appear here automatically.</div>
                      </div>
                    </div>
                  </div>
                )}

                <label className="flex items-center gap-2 cursor-pointer mt-2">
                  <input
                    type="radio"
                    name="imageSource"
                    checked={activeSourceTab === "linked"}
                    onChange={() => setActiveSourceTab("linked")}
                    className="text-blue-600 focus:ring-blue-500 border-slate-300"
                  />
                  <span className="text-sm text-slate-600">Linked Image URL:</span>
                </label>
                
                {activeSourceTab === "linked" && (
                  <div className="pl-6 space-y-2">
                    <p className="text-xs text-slate-500 leading-relaxed">Insert an image from a public web URL. (Not recommended for logos, as the link may break.)</p>
                    <input
                      type="text"
                      className="w-full rounded-md border border-slate-300 p-2 text-sm focus:border-blue-500 outline-none"
                      value={selectedBlock.content?.startsWith("http") ? selectedBlock.content : ""}
                      onChange={(e) => updateBlockContent(selectedBlock.id, e.target.value)}
                      placeholder="https://"
                    />
                  </div>
                )}

                <label className="flex items-center gap-2 cursor-pointer mt-2">
                  <input
                    type="radio"
                    name="imageSource"
                    checked={activeSourceTab === "embedded"}
                    onChange={() => setActiveSourceTab("embedded")}
                    className="text-blue-600 focus:ring-blue-500 border-slate-300"
                  />
                  <span className="text-sm text-slate-600">Embedded Image Upload:</span>
                </label>

                {activeSourceTab === "embedded" && (
                  <div className="pl-6 space-y-3">
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Add an image directly from your computer (PNG recommended for best quality). This will be saved only in this signature, not in your Brand Kit. Upload image files as PNG for best image quality.
                    </p>
                    <div>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        id={`file-upload-panel-${selectedBlock.id}`}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          
                          const config = IMAGE_CONSTRAINTS.logo;
                          
                          if (!config.allowedImageTypes.includes(file.type)) {
                            toast.error(`Invalid file type. Allowed: ${config.allowedImageTypes.map(t => t.split('/')[1]).join(', ')}`);
                            return;
                          }
                          
                          if (file.size > config.fileSizeLimitKb * 1024) {
                            toast.error(`File too large. Max size: ${config.fileSizeLimitKb}KB`);
                            return;
                          }
                          
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            updateBlockContent(selectedBlock.id, reader.result as string);
                            toast.success("Image uploaded successfully!");
                          };
                          reader.readAsDataURL(file);
                          e.target.value = '';
                        }}
                      />
                      <label 
                        htmlFor={`file-upload-panel-${selectedBlock.id}`} 
                        className="inline-block bg-[#1f2937] hover:bg-[#374151] text-white text-xs font-semibold py-2 px-4 rounded-full cursor-pointer transition-colors"
                      >
                        Upload Image
                      </label>
                      <p className="text-[10px] text-slate-400 mt-2">Maximum Size: 2048x2048px | 300KB</p>
                      <p className="text-[11px] text-slate-500 leading-relaxed mt-2">Externally linked images will be embedded into the signature when rendering as a bitmap.</p>
                    </div>
                  </div>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* HYPERLINK */}
          <AccordionItem value="hyperlink" className="border-b-0 border-t">
            <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold uppercase tracking-wider text-slate-600 data-[state=open]:bg-slate-100">
              Hyperlink
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-4">
              <div>
                <label className="mb-1 block text-xs text-slate-600">Destination URL:</label>
                <input
                  type="text"
                  className="w-full rounded-md border border-slate-300 p-2 text-sm focus:border-blue-500 outline-none"
                  value={style.linkUrl || ""}
                  onChange={(e) => updateBlockStyle(selectedBlock.id, { linkUrl: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-600">Alt Text:</label>
                <input
                  type="text"
                  className="w-full rounded-md border border-slate-300 p-2 text-sm focus:border-blue-500 outline-none"
                  value={style.linkAltText || ""}
                  onChange={(e) => updateBlockStyle(selectedBlock.id, { linkAltText: e.target.value })}
                />
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* BACKGROUND */}
          <AccordionItem value="background" className="border-b-0 border-t">
            <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold uppercase tracking-wider text-slate-600 data-[state=open]:bg-slate-100">
              Background
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50">
              <div className="flex rounded-md border border-slate-300 overflow-hidden">
                <input
                  type="text"
                  className="w-full p-2 text-sm outline-none bg-white"
                  value={style.backgroundColor || "transparent"}
                  onChange={(e) => updateBlockStyle(selectedBlock.id, { backgroundColor: e.target.value })}
                  placeholder="transparent"
                />
                <div className="border-l border-slate-300 w-10 flex items-center justify-center bg-slate-50 cursor-pointer hover:bg-slate-100 relative group">
                  <div className="w-4 h-4 border" style={{ backgroundColor: style.backgroundColor && style.backgroundColor !== "transparent" ? style.backgroundColor : "#ffffff" }} />
                  {/* Absolute positioning for a mock color picker */}
                  <input 
                    type="color" 
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    value={style.backgroundColor && style.backgroundColor !== "transparent" ? style.backgroundColor : "#ffffff"}
                    onChange={(e) => updateBlockStyle(selectedBlock.id, { backgroundColor: e.target.value })}
                  />
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* VISIBILITY */}
          <AccordionItem value="visibility" className="border-b-0 border-t">
            <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold uppercase tracking-wider text-slate-600 data-[state=open]:bg-slate-100">
              Visibility Rules
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="radio" 
                  name={`vis-${selectedBlock.id}`} 
                  checked={!style.visibilityMode || style.visibilityMode === "always"}
                  onChange={() => updateBlockStyle(selectedBlock.id, { visibilityMode: "always" })}
                  className="text-blue-500 border-slate-300"
                />
                <span className="text-xs text-slate-700">Always visible</span>
              </label>
              
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="radio" 
                  name={`vis-${selectedBlock.id}`} 
                  checked={style.visibilityMode === "auto_hiding"}
                  onChange={() => updateBlockStyle(selectedBlock.id, { visibilityMode: "auto_hiding" })}
                  className="text-blue-500 border-slate-300"
                />
                <span className="text-xs text-slate-700">Auto-hiding separator</span>
              </label>
              
              {style.visibilityMode === "auto_hiding" && (
                <div className="pl-6 text-[11px] text-slate-500 leading-relaxed">
                  This item will only be visible when there are other visible, non-separator items before and after it in the same group.
                </div>
              )}
              
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="radio" 
                  name={`vis-${selectedBlock.id}`} 
                  checked={style.visibilityMode === "conditional"}
                  onChange={() => updateBlockStyle(selectedBlock.id, { visibilityMode: "conditional" })}
                  className="text-blue-500 border-slate-300"
                />
                <span className="text-xs text-slate-700">Visible when</span>
              </label>

              {style.visibilityMode === "conditional" && (
                <div className="pl-6 space-y-2">
                  <select 
                    className="w-full rounded-md border border-slate-300 p-1.5 text-xs bg-white"
                    value={style.visibilityConditionField || ""}
                    onChange={(e) => updateBlockStyle(selectedBlock.id, { visibilityConditionField: e.target.value })}
                  >
                    <option value="">Select field...</option>
                    <option value="{Recipient}">{'{Recipient}'}</option>
                    <option value="{MobilePhone}">{'{MobilePhone}'}</option>
                  </select>
                  <select 
                    className="w-full rounded-md border border-slate-300 p-1.5 text-xs bg-white"
                    value={style.visibilityConditionOperator || "is not empty"}
                    onChange={(e) => updateBlockStyle(selectedBlock.id, { visibilityConditionOperator: e.target.value })}
                  >
                    <option value="is not empty">is not empty</option>
                    <option value="is empty">is empty</option>
                  </select>
                  <input 
                    type="text"
                    className="w-full rounded-md border border-slate-300 p-1.5 text-xs bg-slate-100 italic"
                    placeholder="value to compare"
                    disabled
                  />
                </div>
              )}
            </AccordionContent>
          </AccordionItem>

          {/* ALIGNMENT */}
          <AccordionItem value="alignment" className="border-b-0 border-t">
            <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold uppercase tracking-wider text-slate-600 data-[state=open]:bg-slate-100">
              Alignment
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-2">
              <label className="block text-xs text-slate-600">Horizontal:</label>
              <div className="flex rounded-md overflow-hidden border border-slate-300 text-xs font-medium">
                <button 
                  onClick={() => updateBlockStyle(selectedBlock.id, { textAlign: "left" })}
                  className={`flex-1 py-1.5 text-center transition-colors border-r border-slate-300 ${(!style.textAlign || style.textAlign === "left") ? "bg-[#1f2937] text-white" : "bg-slate-50 text-slate-700 hover:bg-slate-100"}`}
                >
                  Left
                </button>
                <button 
                  onClick={() => updateBlockStyle(selectedBlock.id, { textAlign: "center" })}
                  className={`flex-1 py-1.5 text-center transition-colors border-r border-slate-300 ${style.textAlign === "center" ? "bg-[#1f2937] text-white" : "bg-slate-50 text-slate-700 hover:bg-slate-100"}`}
                >
                  Center
                </button>
                <button 
                  onClick={() => updateBlockStyle(selectedBlock.id, { textAlign: "right" })}
                  className={`flex-1 py-1.5 text-center transition-colors ${style.textAlign === "right" ? "bg-[#1f2937] text-white" : "bg-slate-50 text-slate-700 hover:bg-slate-100"}`}
                >
                  Right
                </button>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* BORDER */}
          <AccordionItem value="border" className="border-b-0 border-t">
            <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold uppercase tracking-wider text-slate-600 data-[state=open]:bg-slate-100">
              Border
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-3">
              <div className="space-y-1">
                <label className="block text-xs text-slate-500 font-medium">All</label>
                <div className="flex items-center gap-1">
                  <select 
                    className="flex-1 rounded border border-slate-300 p-1 text-xs"
                    value={style.borderStyle || "Solid"}
                    onChange={(e) => updateBlockStyle(selectedBlock.id, { borderStyle: e.target.value })}
                  >
                    <option value="Solid">Solid</option>
                    <option value="Dashed">Dashed</option>
                    <option value="Dotted">Dotted</option>
                    <option value="None">None</option>
                  </select>
                  <div className="flex items-center border border-slate-300 rounded overflow-hidden">
                     <input 
                       type="number" 
                       className="w-12 p-1 text-xs text-center border-r border-slate-300 outline-none" 
                       value={style.borderWidth !== undefined ? style.borderWidth : 0}
                       onChange={(e) => updateBlockStyle(selectedBlock.id, { borderWidth: Number(e.target.value) })}
                     />
                     <span className="bg-slate-50 px-2 py-1 text-xs text-slate-500">px</span>
                  </div>
                  <div className="flex items-center border border-slate-300 rounded overflow-hidden flex-1 bg-white">
                     <input 
                       type="text" 
                       className="w-full p-1 text-xs outline-none uppercase" 
                       value={style.borderColor || "#000000"}
                       onChange={(e) => updateBlockStyle(selectedBlock.id, { borderColor: e.target.value })}
                     />
                     <div className="p-1 px-2 border-l border-slate-300 bg-slate-50 relative">
                        <div className="w-3 h-3 bg-black border" style={{ backgroundColor: style.borderColor || "#000000" }} />
                        <input 
                          type="color" 
                          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                          value={style.borderColor || "#000000"}
                          onChange={(e) => updateBlockStyle(selectedBlock.id, { borderColor: e.target.value })}
                        />
                     </div>
                  </div>
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer mt-2">
                <input 
                  type="checkbox" 
                  className="rounded text-blue-500 border-slate-300"
                  checked={style.borderAllSame !== false}
                  onChange={(e) => updateBlockStyle(selectedBlock.id, { borderAllSame: e.target.checked })}
                />
                <span className="text-xs text-slate-700">All the same</span>
              </label>

              {style.borderAllSame === false && (
                <div className="space-y-3 mt-3 pt-3 border-t border-slate-100">
                  {/* Left Border */}
                  <div className="space-y-1">
                    <label className="block text-xs text-slate-500">Left</label>
                    <div className="flex items-center gap-1">
                      <select 
                        className="flex-1 rounded border border-slate-300 p-1 text-xs"
                        value={style.borderLeftStyle || "Solid"}
                        onChange={(e) => updateBlockStyle(selectedBlock.id, { borderLeftStyle: e.target.value })}
                      >
                        <option value="Solid">Solid</option>
                        <option value="None">None</option>
                      </select>
                      <div className="flex items-center border border-slate-300 rounded overflow-hidden">
                        <input 
                          type="number" 
                          className="w-12 p-1 text-xs text-center border-r border-slate-300 outline-none" 
                          value={style.borderLeftWidth !== undefined ? style.borderLeftWidth : 0}
                          onChange={(e) => updateBlockStyle(selectedBlock.id, { borderLeftWidth: Number(e.target.value) })}
                        />
                        <span className="bg-slate-50 px-2 py-1 text-xs text-slate-500">px</span>
                      </div>
                      <div className="flex items-center border border-slate-300 rounded overflow-hidden flex-1 bg-white">
                        <input type="text" className="w-full p-1 text-xs outline-none" value={style.borderLeftColor || "#000000"} onChange={(e) => updateBlockStyle(selectedBlock.id, { borderLeftColor: e.target.value })} />
                      </div>
                    </div>
                  </div>
                  {/* Right Border */}
                  <div className="space-y-1">
                    <label className="block text-xs text-slate-500">Right</label>
                    <div className="flex items-center gap-1">
                      <select 
                        className="flex-1 rounded border border-slate-300 p-1 text-xs"
                        value={style.borderRightStyle || "Solid"}
                        onChange={(e) => updateBlockStyle(selectedBlock.id, { borderRightStyle: e.target.value })}
                      >
                        <option value="Solid">Solid</option>
                        <option value="None">None</option>
                      </select>
                      <div className="flex items-center border border-slate-300 rounded overflow-hidden">
                        <input 
                          type="number" 
                          className="w-12 p-1 text-xs text-center border-r border-slate-300 outline-none" 
                          value={style.borderRightWidth !== undefined ? style.borderRightWidth : 0}
                          onChange={(e) => updateBlockStyle(selectedBlock.id, { borderRightWidth: Number(e.target.value) })}
                        />
                        <span className="bg-slate-50 px-2 py-1 text-xs text-slate-500">px</span>
                      </div>
                      <div className="flex items-center border border-slate-300 rounded overflow-hidden flex-1 bg-white">
                        <input type="text" className="w-full p-1 text-xs outline-none" value={style.borderRightColor || "#000000"} onChange={(e) => updateBlockStyle(selectedBlock.id, { borderRightColor: e.target.value })} />
                      </div>
                    </div>
                  </div>
                  {/* Top Border */}
                  <div className="space-y-1">
                    <label className="block text-xs text-slate-500">Top</label>
                    <div className="flex items-center gap-1">
                      <select 
                        className="flex-1 rounded border border-slate-300 p-1 text-xs"
                        value={style.borderTopStyle || "Solid"}
                        onChange={(e) => updateBlockStyle(selectedBlock.id, { borderTopStyle: e.target.value })}
                      >
                        <option value="Solid">Solid</option>
                        <option value="None">None</option>
                      </select>
                      <div className="flex items-center border border-slate-300 rounded overflow-hidden">
                        <input 
                          type="number" 
                          className="w-12 p-1 text-xs text-center border-r border-slate-300 outline-none" 
                          value={style.borderTopWidth !== undefined ? style.borderTopWidth : 0}
                          onChange={(e) => updateBlockStyle(selectedBlock.id, { borderTopWidth: Number(e.target.value) })}
                        />
                        <span className="bg-slate-50 px-2 py-1 text-xs text-slate-500">px</span>
                      </div>
                      <div className="flex items-center border border-slate-300 rounded overflow-hidden flex-1 bg-white">
                        <input type="text" className="w-full p-1 text-xs outline-none" value={style.borderTopColor || "#000000"} onChange={(e) => updateBlockStyle(selectedBlock.id, { borderTopColor: e.target.value })} />
                      </div>
                    </div>
                  </div>
                  {/* Bottom Border */}
                  <div className="space-y-1">
                    <label className="block text-xs text-slate-500">Bottom</label>
                    <div className="flex items-center gap-1">
                      <select 
                        className="flex-1 rounded border border-slate-300 p-1 text-xs"
                        value={style.borderBottomStyle || "Solid"}
                        onChange={(e) => updateBlockStyle(selectedBlock.id, { borderBottomStyle: e.target.value })}
                      >
                        <option value="Solid">Solid</option>
                        <option value="None">None</option>
                      </select>
                      <div className="flex items-center border border-slate-300 rounded overflow-hidden">
                        <input 
                          type="number" 
                          className="w-12 p-1 text-xs text-center border-r border-slate-300 outline-none" 
                          value={style.borderBottomWidth !== undefined ? style.borderBottomWidth : 0}
                          onChange={(e) => updateBlockStyle(selectedBlock.id, { borderBottomWidth: Number(e.target.value) })}
                        />
                        <span className="bg-slate-50 px-2 py-1 text-xs text-slate-500">px</span>
                      </div>
                      <div className="flex items-center border border-slate-300 rounded overflow-hidden flex-1 bg-white">
                        <input type="text" className="w-full p-1 text-xs outline-none" value={style.borderBottomColor || "#000000"} onChange={(e) => updateBlockStyle(selectedBlock.id, { borderBottomColor: e.target.value })} />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </AccordionContent>
          </AccordionItem>

          {/* PADDING */}
          <AccordionItem value="padding" className="border-b-0 border-t">
            <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold uppercase tracking-wider text-slate-600 data-[state=open]:bg-slate-100">
              Padding
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-3">
              <div className="space-y-1">
                <label className="block text-xs text-slate-500 font-medium">All</label>
                <div className="flex items-center border border-slate-300 rounded overflow-hidden w-full max-w-[150px]">
                  <input 
                    type="number" 
                    className="flex-1 p-1.5 text-sm outline-none pl-3" 
                    value={style.paddingAll !== undefined ? style.paddingAll : 0}
                    onChange={(e) => updateBlockStyle(selectedBlock.id, { paddingAll: Number(e.target.value) })}
                  />
                  <div className="bg-slate-50 px-3 py-1.5 text-xs text-slate-500 border-l border-slate-300 flex items-center gap-1">
                    px <span className="text-[10px]">▼</span>
                  </div>
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer mt-2">
                <input 
                  type="checkbox" 
                  className="rounded text-blue-500 border-slate-300"
                  checked={style.paddingAllSame !== false}
                  onChange={(e) => updateBlockStyle(selectedBlock.id, { paddingAllSame: e.target.checked })}
                />
                <span className="text-xs text-slate-700">All the same</span>
              </label>

              {style.paddingAllSame === false && (
                <div className="space-y-2 mt-3 pt-3 border-t border-slate-100">
                  <div className="space-y-1">
                    <label className="block text-xs text-slate-500">Left</label>
                    <div className="flex items-center border border-slate-300 rounded overflow-hidden w-full">
                      <input 
                        type="number" 
                        className="flex-1 p-1 text-sm outline-none pl-3" 
                        value={style.paddingLeft !== undefined ? style.paddingLeft : 0}
                        onChange={(e) => updateBlockStyle(selectedBlock.id, { paddingLeft: Number(e.target.value) })}
                      />
                      <div className="bg-slate-50 px-2 py-1 text-xs text-slate-500 border-l border-slate-300">px</div>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs text-slate-500">Right</label>
                    <div className="flex items-center border border-slate-300 rounded overflow-hidden w-full">
                      <input 
                        type="number" 
                        className="flex-1 p-1 text-sm outline-none pl-3" 
                        value={style.paddingRight !== undefined ? style.paddingRight : 0}
                        onChange={(e) => updateBlockStyle(selectedBlock.id, { paddingRight: Number(e.target.value) })}
                      />
                      <div className="bg-slate-50 px-2 py-1 text-xs text-slate-500 border-l border-slate-300">px</div>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs text-slate-500">Top</label>
                    <div className="flex items-center border border-slate-300 rounded overflow-hidden w-full">
                      <input 
                        type="number" 
                        className="flex-1 p-1 text-sm outline-none pl-3" 
                        value={style.paddingTop !== undefined ? style.paddingTop : 0}
                        onChange={(e) => updateBlockStyle(selectedBlock.id, { paddingTop: Number(e.target.value) })}
                      />
                      <div className="bg-slate-50 px-2 py-1 text-xs text-slate-500 border-l border-slate-300">px</div>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs text-slate-500">Bottom</label>
                    <div className="flex items-center border border-slate-300 rounded overflow-hidden w-full">
                      <input 
                        type="number" 
                        className="flex-1 p-1 text-sm outline-none pl-3" 
                        value={style.paddingBottom !== undefined ? style.paddingBottom : 0}
                        onChange={(e) => updateBlockStyle(selectedBlock.id, { paddingBottom: Number(e.target.value) })}
                      />
                      <div className="bg-slate-50 px-2 py-1 text-xs text-slate-500 border-l border-slate-300">px</div>
                    </div>
                  </div>
                </div>
              )}
            </AccordionContent>
          </AccordionItem>

          {/* SIZE */}
          <AccordionItem value="size" className="border-b-0 border-t border-b">
            <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold uppercase tracking-wider text-slate-600 data-[state=open]:bg-slate-100">
              Size
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-4">
              <div className="flex items-start gap-2 p-3 bg-amber-100/50 rounded-md border border-amber-200">
                <AlertCircle className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" />
                <p className="text-[11px] text-amber-800 leading-relaxed font-medium">Maintain image aspect ratio for best quality. Images may still look blurry.</p>
              </div>

              <div className="space-y-1">
                <label className="block text-xs text-slate-600">Width:</label>
                <div className="flex items-center border border-slate-300 rounded overflow-hidden w-full">
                  <input 
                    type="text" 
                    className="flex-1 p-1.5 text-sm outline-none pl-3" 
                    placeholder="auto"
                    value={style.width !== undefined ? style.width : "auto"}
                    onChange={(e) => updateBlockStyle(selectedBlock.id, { width: e.target.value })}
                  />
                  <div className="bg-slate-50 px-3 py-1.5 text-xs text-slate-500 border-l border-slate-300 flex items-center gap-1">
                    px <span className="text-[10px]">▼</span>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs text-slate-600">Height:</label>
                <div className="flex items-center border border-slate-300 rounded overflow-hidden w-full">
                  <input 
                    type="text" 
                    className="flex-1 p-1.5 text-sm outline-none pl-3" 
                    placeholder="auto"
                    value={style.height !== undefined ? style.height : "auto"}
                    onChange={(e) => updateBlockStyle(selectedBlock.id, { height: e.target.value })}
                  />
                  <div className="bg-slate-50 px-3 py-1.5 text-xs text-slate-500 border-l border-slate-300 flex items-center gap-1">
                    px <span className="text-[10px]">▼</span>
                  </div>
                </div>
              </div>
              
              <div className="text-[10px] text-slate-500 leading-relaxed pt-1">
                To use the original image dimensions, leave both values blank.<br/>
                To maintain aspect ratio, leave one value blank.
              </div>
            </AccordionContent>
          </AccordionItem>

        </Accordion>
      </div>

      <div className="absolute bottom-0 w-80 p-4 bg-white border-t border-slate-200">
        <button
          onClick={() => removeBlock(selectedBlock.id)}
          className="w-full py-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 rounded-md text-sm font-semibold transition-colors shadow-sm"
        >
          Delete Element
        </button>
      </div>
    </div>
  );
}
