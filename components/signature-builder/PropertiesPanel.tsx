"use client";

import React from "react";
import { useSignatureBuilderStore } from "./store";
import { SignatureBlock } from "./types";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Bold, Italic, Underline as UnderlineIcon, AlignLeft, AlignCenter, AlignRight, Upload } from "lucide-react";
import { IMAGE_CONSTRAINTS } from "./config";
import { toast } from "sonner";
import { ImagePropertiesPanel } from "./ImagePropertiesPanel";
import { SignatureRootPropertiesPanel } from "./SignatureRootPropertiesPanel";
import { TablePropertiesPanel } from "./TablePropertiesPanel";
import { TableCellPropertiesPanel } from "./TableCellPropertiesPanel";

const findBlockRecursive = (blocks: SignatureBlock[], id: string): SignatureBlock | undefined => {
  for (const block of blocks) {
    if (block.id === id) return block;
    if (block.children && block.children.length > 0) {
      const found = findBlockRecursive(block.children, id);
      if (found) return found;
    }
  }
  return undefined;
};

/** Find the direct parent of a block by its child id */
const findParentBlock = (blocks: SignatureBlock[], childId: string): SignatureBlock | undefined => {
  for (const block of blocks) {
    if (block.children?.some((c) => c.id === childId)) return block;
    const found = findParentBlock(block.children ?? [], childId);
    if (found) return found;
  }
  return undefined;
};

/** Walk up to find the nearest ancestor of a given type */
const findAncestorOfType = (blocks: SignatureBlock[], childId: string, type: string): SignatureBlock | undefined => {
  const parent = findParentBlock(blocks, childId);
  if (!parent) return undefined;
  if (parent.type === type) return parent;
  return findAncestorOfType(blocks, parent.id, type);
};

export function PropertiesPanel() {
  const { blocks, selectedId, updateBlockStyle, updateBlockContent, updateSocialLinks, activeEditor } = useSignatureBuilderStore();

  const selectedBlock = selectedId ? findBlockRecursive(blocks, selectedId) : undefined;


  if (!selectedBlock) {
    return <SignatureRootPropertiesPanel />;
  }

  // Determine what panels should be open by default based on the selected block type
  const defaultOpenPanels = ["text", "layout", "spacing", "image", "social"];

  if (selectedBlock.type === "image" || selectedBlock.type === "logo" || selectedBlock.type === "banner" || selectedBlock.type === "user_photo") {
    return <ImagePropertiesPanel selectedBlock={selectedBlock} />;
  }

  if (selectedBlock.type === "table") {
    return <TablePropertiesPanel block={selectedBlock} />;
  }

  if (selectedBlock.type === "table_cell") {
    const parentTable = findAncestorOfType(blocks, selectedBlock.id, "table");
    return <TableCellPropertiesPanel block={selectedBlock} tableBlock={parentTable} />;
  }

  return (
    <div className="w-80 border-l bg-slate-50 flex flex-col h-full overflow-hidden relative">
      <div className="border-b bg-white p-4">
        <h3 className="font-semibold text-slate-800 capitalize">{selectedBlock.type} Properties</h3>
        <p className="text-xs text-slate-500 mt-1">Configure selected element</p>
      </div>
      
      <div className="flex-1 overflow-y-auto custom-scrollbar pb-24">
        <Accordion type="multiple" defaultValue={defaultOpenPanels} className="w-full">
          
          {/* CONTENT SECTION */}
          {["text", "image", "banner", "user_photo", "rotating_banner"].includes(selectedBlock.type) && (
            <AccordionItem value="content" className="border-b-0 border-t">
              <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold uppercase tracking-wider text-slate-600 data-[state=open]:bg-slate-100">
                Content
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-4">
                {selectedBlock.type === "text" ? (
                  <textarea
                    className="w-full rounded-md border border-slate-300 p-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-colors"
                    rows={4}
                    value={selectedBlock.content || ""}
                    onChange={(e) => updateBlockContent(selectedBlock.id, e.target.value)}
                    placeholder="Enter text or {Token}"
                  />
                ) : (
                  <div className="space-y-3">
                    <div className="rounded-md border-2 border-dashed border-slate-300 p-4 text-center hover:bg-slate-100 transition-colors">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        id={`file-upload-${selectedBlock.id}`}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          
                          // Determine config based on block type
                          let configKey: "banner" | "logo" | "icon" = "icon";
                          if (selectedBlock.type === "banner" || selectedBlock.type === "rotating_banner") configKey = "banner";
                          if (selectedBlock.type === "image" || selectedBlock.type === "user_photo") configKey = "logo";
                          
                          const config = IMAGE_CONSTRAINTS[configKey];
                          
                          // Validate Type
                          if (!config.allowedImageTypes.includes(file.type)) {
                            toast.error(`Invalid file type. Allowed: ${config.allowedImageTypes.map(t => t.split('/')[1]).join(', ')}`);
                            return;
                          }
                          
                          // Validate Size
                          if (file.size > config.fileSizeLimitKb * 1024) {
                            toast.error(`File too large. Max size: ${config.fileSizeLimitKb}KB`);
                            return;
                          }
                          
                          // Validate Dimensions
                          const img = new Image();
                          img.onload = () => {
                            if (img.width > config.imageWidthPx || img.height > config.imageHeightPx) {
                              toast.error(`Image too large. Max dimensions: ${config.imageWidthPx}x${config.imageHeightPx}px (Uploaded: ${img.width}x${img.height}px)`);
                              return;
                            }
                            
                            // Convert to Base64
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              updateBlockContent(selectedBlock.id, reader.result as string);
                              toast.success("Image uploaded successfully!");
                            };
                            reader.readAsDataURL(file);
                          };
                          img.src = URL.createObjectURL(file);
                          
                          // Reset input value so same file can be uploaded again if needed
                          e.target.value = '';
                        }}
                      />
                      <label htmlFor={`file-upload-${selectedBlock.id}`} className="cursor-pointer flex flex-col items-center">
                        <Upload size={20} className="text-slate-400 mb-2" />
                        <span className="text-xs font-semibold text-blue-600">Click to upload image</span>
                        <span className="text-[10px] text-slate-500 mt-1">
                          {selectedBlock.type === "banner" ? "Max 600x100px (5MB)" : selectedBlock.type === "image" ? "Max 200x150px (5MB)" : "Max 150x150px (5MB)"}
                        </span>
                      </label>
                    </div>
                    {selectedBlock.content && selectedBlock.content.startsWith("data:image") && (
                       <div className="mt-2 text-xs text-emerald-600 flex items-center justify-center gap-1 font-medium bg-emerald-50 py-1.5 rounded-md border border-emerald-100">
                         ✓ Image loaded
                       </div>
                    )}
                  </div>
                )}
              </AccordionContent>
            </AccordionItem>
          )}

          {/* TEXT / TYPOGRAPHY SECTION */}
          <AccordionItem value="text" className="border-b-0 border-t">
            <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold uppercase tracking-wider text-slate-600 data-[state=open]:bg-slate-100">
              Text
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-4">
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">Font Family</label>
                <select
                  className="w-full rounded-md border border-slate-300 p-2 text-sm bg-white"
                  value={selectedBlock.style.fontFamily || ""}
                  onChange={(e) => updateBlockStyle(selectedBlock.id, { fontFamily: e.target.value })}
                >
                  <option value="">Default Inherit</option>
                  <option value="Arial, sans-serif">Arial</option>
                  <option value="Calibri, sans-serif">Calibri</option>
                  <option value="'Century Gothic', sans-serif">Century Gothic</option>
                  <option value="'Comic Sans MS', cursive">Comic Sans MS</option>
                  <option value="'Courier New', monospace">Courier New</option>
                  <option value="Georgia, serif">Georgia</option>
                  <option value="Impact, sans-serif">Impact</option>
                  <option value="Tahoma, sans-serif">Tahoma</option>
                  <option value="'Times New Roman', serif">Times New Roman</option>
                  <option value="'Trebuchet MS', sans-serif">Trebuchet MS</option>
                  <option value="Verdana, sans-serif">Verdana</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">Font Size (px)</label>
                  <input
                    type="number"
                    className="w-full rounded-md border border-slate-300 p-2 text-sm bg-white"
                    value={selectedBlock.style.fontSize || ""}
                    onChange={(e) => updateBlockStyle(selectedBlock.id, { fontSize: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">Line Height</label>
                  <input
                    type="number"
                    className="w-full rounded-md border border-slate-300 p-2 text-sm bg-white"
                    value={selectedBlock.style.lineHeight || ""}
                    onChange={(e) => updateBlockStyle(selectedBlock.id, { lineHeight: Number(e.target.value) })}
                    placeholder="Auto"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">Text Color</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      className="h-8 w-8 cursor-pointer rounded border p-0.5 bg-white"
                      value={selectedBlock.style.color || "#000000"}
                      onChange={(e) => updateBlockStyle(selectedBlock.id, { color: e.target.value })}
                    />
                    <input
                      type="text"
                      className="w-full rounded-md border border-slate-300 p-1.5 text-xs bg-white uppercase"
                      value={selectedBlock.style.color || "#000000"}
                      onChange={(e) => updateBlockStyle(selectedBlock.id, { color: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">Inline Formatting</label>
                  <div className="flex items-center gap-1 rounded-md border border-slate-300 bg-white p-1">
                    <button
                      type="button"
                      onClick={() => activeEditor?.chain().focus().toggleBold().run()}
                      className="flex-1 rounded p-1 text-slate-600 hover:bg-slate-100 flex justify-center"
                      title="Bold"
                    >
                      <Bold size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => activeEditor?.chain().focus().toggleItalic().run()}
                      className="flex-1 rounded p-1 text-slate-600 hover:bg-slate-100 flex justify-center"
                      title="Italic"
                    >
                      <Italic size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => activeEditor?.chain().focus().toggleUnderline().run()}
                      className="flex-1 rounded p-1 text-slate-600 hover:bg-slate-100 flex justify-center"
                      title="Underline"
                    >
                      <UnderlineIcon size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* LAYOUT DIRECTION SECTION */}
          {selectedBlock.type === "row" && (
            <AccordionItem value="layout" className="border-b-0 border-t">
              <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold uppercase tracking-wider text-slate-600 data-[state=open]:bg-slate-100">
                Layout Direction
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-4">
                <div className="text-xs text-slate-500 mb-2">
                  Configure row and column sizing layouts.
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">Column Ratio</label>
                  <select
                    className="w-full rounded-md border border-slate-300 p-2 text-sm bg-white"
                    value={selectedBlock.style.layout || "50-50"}
                    onChange={(e) => {
                      const layout = e.target.value as any;
                      updateBlockStyle(selectedBlock.id, { layout });
                    }}
                  >
                    <option value="50-50">50% / 50%</option>
                    <option value="30-70">30% / 70%</option>
                    <option value="40-60">40% / 60%</option>
                    <option value="60-40">60% / 40%</option>
                    <option value="70-30">70% / 30%</option>
                  </select>
                </div>
              </AccordionContent>
            </AccordionItem>
          )}

          {/* VISIBILITY & RULES SECTION */}
          {["row", "group", "column"].includes(selectedBlock.type) && (
            <AccordionItem value="visibility" className="border-b-0 border-t">
              <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold uppercase tracking-wider text-slate-600 data-[state=open]:bg-slate-100">
                Visibility Rules
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-4">
                <div className="text-xs text-slate-500 mb-2">
                  Hide this entire block if a specific data field is empty.
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">Hide if empty field</label>
                  <select
                    className="w-full rounded-md border border-slate-300 p-2 text-sm bg-white"
                    value={selectedBlock.style.hideIfEmpty || ""}
                    onChange={(e) => updateBlockStyle(selectedBlock.id, { hideIfEmpty: e.target.value })}
                  >
                    <option value="">Always Visible</option>
                    <option value="{Mobile}">Mobile</option>
                    <option value="{Telephone}">Telephone</option>
                    <option value="{JobTitle}">Job Title</option>
                    <option value="{Department}">Department</option>
                    <option value="{StreetAddress}">Street Address</option>
                  </select>
                </div>
              </AccordionContent>
            </AccordionItem>
          )}

          {/* IMAGE SETTINGS SECTION */}
          {selectedBlock.type === "image" && (
            <AccordionItem value="image" className="border-b-0 border-t">
              <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold uppercase tracking-wider text-slate-600 data-[state=open]:bg-slate-100">
                Image Settings
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-4">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">Image Width (px)</label>
                  <input
                    type="number"
                    className="w-full rounded-md border border-slate-300 p-2 text-sm bg-white"
                    placeholder="e.g. 150"
                    value={typeof selectedBlock.style.width === 'string' ? selectedBlock.style.width.replace('px', '') : (selectedBlock.style.width || "")}
                    onChange={(e) => updateBlockStyle(selectedBlock.id, { width: e.target.value ? `${e.target.value}px` : undefined })}
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Height scales proportionally.</p>
                </div>
              </AccordionContent>
            </AccordionItem>
          )}

          {/* SOCIAL NETWORKS SECTION */}
          {selectedBlock.type === "social" && (
            <AccordionItem value="social" className="border-b-0 border-t">
              <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold uppercase tracking-wider text-slate-600 data-[state=open]:bg-slate-100">
                Social Networks
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-4">
                <div className="text-xs text-slate-500 mb-2">
                  Configure the social links displayed in this block.
                </div>
                {selectedBlock.socialLinks?.map((link, idx) => (
                  <div key={idx} className="space-y-2 border-b border-slate-200 pb-3 last:border-0 last:pb-0">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={link.enabled}
                        onChange={(e) => {
                          const newLinks = [...(selectedBlock.socialLinks || [])];
                          newLinks[idx] = { ...link, enabled: e.target.checked };
                          updateSocialLinks(selectedBlock.id, newLinks);
                        }}
                        className="rounded border-slate-300 text-blue-500 focus:ring-blue-500 h-4 w-4 cursor-pointer" 
                      />
                      <span className="text-[11px] font-semibold uppercase text-slate-600 capitalize">{link.network}</span>
                    </label>
                    {link.enabled && (
                      <input
                        type="text"
                        placeholder={`${link.network} URL`}
                        className="w-full rounded-md border border-slate-300 p-2 text-xs bg-white focus:border-blue-500 outline-none"
                        value={link.url}
                        onChange={(e) => {
                          const newLinks = [...(selectedBlock.socialLinks || [])];
                          newLinks[idx] = { ...link, url: e.target.value };
                          updateSocialLinks(selectedBlock.id, newLinks);
                        }}
                      />
                    )}
                  </div>
                ))}
              </AccordionContent>
            </AccordionItem>
          )}

          {/* SPACING SECTION */}
          <AccordionItem value="spacing" className="border-b-0 border-t border-b">
            <AccordionTrigger className="px-4 py-3 hover:bg-slate-100 text-[13px] font-semibold uppercase tracking-wider text-slate-600 data-[state=open]:bg-slate-100">
              Spacing
            </AccordionTrigger>
            <AccordionContent className="px-4 pb-4 pt-2 bg-slate-50 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">Padding Top</label>
                  <div className="relative">
                    <input
                      type="number"
                      className="w-full rounded-md border border-slate-300 p-2 pr-6 text-sm bg-white"
                      value={selectedBlock.style.paddingTop || ""}
                      onChange={(e) => updateBlockStyle(selectedBlock.id, { paddingTop: Number(e.target.value) })}
                    />
                    <span className="absolute right-2 top-2 text-xs text-slate-400">px</span>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">Padding Bottom</label>
                  <div className="relative">
                    <input
                      type="number"
                      className="w-full rounded-md border border-slate-300 p-2 pr-6 text-sm bg-white"
                      value={selectedBlock.style.paddingBottom || ""}
                      onChange={(e) => updateBlockStyle(selectedBlock.id, { paddingBottom: Number(e.target.value) })}
                    />
                    <span className="absolute right-2 top-2 text-xs text-slate-400">px</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">Padding Left</label>
                  <div className="relative">
                    <input
                      type="number"
                      className="w-full rounded-md border border-slate-300 p-2 pr-6 text-sm bg-white"
                      value={selectedBlock.style.paddingLeft || ""}
                      onChange={(e) => updateBlockStyle(selectedBlock.id, { paddingLeft: Number(e.target.value) })}
                    />
                    <span className="absolute right-2 top-2 text-xs text-slate-400">px</span>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">Padding Right</label>
                  <div className="relative">
                    <input
                      type="number"
                      className="w-full rounded-md border border-slate-300 p-2 pr-6 text-sm bg-white"
                      value={selectedBlock.style.paddingRight || ""}
                      onChange={(e) => updateBlockStyle(selectedBlock.id, { paddingRight: Number(e.target.value) })}
                    />
                    <span className="absolute right-2 top-2 text-xs text-slate-400">px</span>
                  </div>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
          
        </Accordion>
      </div>

      <div className="absolute bottom-0 w-80 p-4 bg-white border-t border-slate-200 z-10">
        <button
          onClick={() => removeBlock(selectedBlock.id)}
          className="w-full py-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 rounded-md text-sm font-semibold transition-colors shadow-sm flex items-center justify-center gap-2"
        >
          <span className="text-red-500 text-lg leading-none">&times;</span>
          Delete Element
        </button>
      </div>
    </div>
  );
}

