"use client";

import React from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, horizontalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useSignatureBuilderStore } from "./store";
import { SignatureBlock } from "./types";
import { RichTextEditor } from "./RichTextEditor";
import { MessageCircle, MessageSquare, Briefcase, Camera } from "lucide-react";

function BlockRenderer({ block }: { block: SignatureBlock }) {
  const { selectedId, selectBlock, removeBlock } = useSignatureBuilderStore();
  const isSelected = selectedId === block.id;

  const isContainerOnly = block.type === "column"; // Columns cannot be dragged
  const isGroup = block.type === "group";

  const sortable = useSortable({
    id: block.id,
    data: { type: "block", block },
    disabled: isContainerOnly, 
  });

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = sortable;

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    width: block.style.width,
  };

  if (isContainerOnly) {
    return (
      <div
        className={`flex-1 border border-dashed ${block.children.length === 0 ? "border-slate-300 min-h-[40px]" : "border-transparent"} p-0.5`}
      >
        <SortableContext items={block.children.map((b) => b.id)} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col min-h-[30px]" ref={setNodeRef} id={block.id}>
            {block.children.map((child) => (
              <BlockRenderer key={child.id} block={child} />
            ))}
          </div>
        </SortableContext>
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative rounded-sm border ${block.type === "row" || block.type === "column" ? "w-full block" : "w-fit inline-block min-w-[50px]"} ${
        isSelected ? "border-blue-500 bg-blue-50/20" : "border-transparent hover:border-slate-200"
      }`}
      onClick={(e) => {
        e.stopPropagation();
        selectBlock(block.id);
      }}
    >
      {/* Drag handle */}
      <div
        {...attributes}
        {...listeners}
        className={`absolute left-0 top-0 -ml-3 -mt-3 hidden h-6 w-6 cursor-grab items-center justify-center rounded-full bg-slate-200 text-slate-500 hover:bg-slate-300 group-hover:flex z-10 ${
          isSelected ? "flex" : ""
        }`}
      >
        &#8942;&#8942;
      </div>

      {/* Delete button */}
      <button
        className={`absolute right-0 top-0 -mr-3 -mt-3 hidden h-6 w-6 items-center justify-center rounded-full bg-red-100 text-red-500 hover:bg-red-200 group-hover:flex z-10 ${
          isSelected ? "flex" : ""
        }`}
        onClick={(e) => {
          e.stopPropagation();
          removeBlock(block.id);
        }}
      >
        &times;
      </button>

      <div
        className={block.type === "row" || block.type === "column" ? "w-full" : "w-fit"}
        style={{
          fontFamily: block.style.fontFamily,
          fontSize: block.style.fontSize,
          color: block.style.color,
          lineHeight: block.style.lineHeight ? `${block.style.lineHeight}px` : undefined,
          padding: `${block.style.paddingTop || 0}px ${block.style.paddingRight || 0}px ${block.style.paddingBottom || 0}px ${block.style.paddingLeft || 0}px`,
          backgroundColor: block.style.backgroundColor,
          textAlign: block.style.textAlign,
          fontWeight: block.style.fontWeight,
        }}
      >
        {block.type === "text" && (
          <RichTextEditor 
            value={block.content || "Text Block"} 
            onChange={(html) => useSignatureBuilderStore.getState().updateBlockContent(block.id, html)}
            readOnly={!isSelected}
          />
        )}
        {block.type === "image" && (
          block.content ? (
            <img src={block.content} alt="Block" style={{ width: block.style.width || "100%", maxWidth: "100%" }} />
          ) : (
            <div className="flex h-12 items-center justify-center bg-slate-100 text-xs text-slate-400">Image Placeholder</div>
          )
        )}
        {block.type === "social" && (
          <div className="flex items-center gap-2">
            {block.socialLinks?.filter(l => l.enabled).map((link, idx) => (
              <a key={idx} href={link.url} target="_blank" rel="noopener noreferrer" className="text-slate-500 hover:text-slate-700">
                {link.network === "facebook" && <MessageCircle size={24} />}
                {link.network === "twitter" && <MessageSquare size={24} />}
                {link.network === "linkedin" && <Briefcase size={24} />}
                {link.network === "instagram" && <Camera size={24} />}
              </a>
            ))}
            {(!block.socialLinks || block.socialLinks.filter(l => l.enabled).length === 0) && (
              <div className="text-xs text-slate-400 italic">No social networks enabled.</div>
            )}
          </div>
        )}
        {block.type === "divider" && <hr className="border-slate-300 my-1" />}
        
        {block.type === "row" && (
          <div className="flex w-full">
            {block.children.map((col) => (
              <BlockRenderer key={col.id} block={col} />
            ))}
          </div>
        )}

        {!["text", "image", "social", "divider", "row", "group", "column"].includes(block.type) && (
          <div className="flex h-8 w-full items-center justify-center bg-slate-50 text-[10px] text-slate-400 border border-dashed border-slate-300 rounded overflow-hidden px-2">
            [{block.type.replace(/_/g, " ")}]
          </div>
        )}

        {isGroup && (
          <div className={`flex flex-wrap items-center gap-1 border border-dashed ${block.children.length === 0 ? "border-slate-300 min-h-[30px] min-w-[60px]" : "border-transparent"} p-0.5`}>
            <SortableContext items={block.children.map((b) => b.id)} strategy={horizontalListSortingStrategy}>
               {block.children.map((child) => (
                 <BlockRenderer key={child.id} block={child} />
               ))}
            </SortableContext>
          </div>
        )}
      </div>
    </div>
  );
}

export function CanvasDropzone() {
  const { blocks, selectBlock } = useSignatureBuilderStore();
  const { setNodeRef, isOver } = useDroppable({
    id: "canvas",
  });

  return (
    <div
      className="flex-1 overflow-auto bg-slate-100 p-8"
      onClick={() => selectBlock(null)} // Deselect when clicking outside
    >
      <div className="mx-auto max-w-3xl rounded-xl border bg-white p-8 shadow-sm">
        <div className="mb-4 text-sm font-semibold text-slate-400">Signature Preview</div>
        <div
          ref={setNodeRef}
          className={`min-h-[300px] rounded-lg p-4 transition-colors ${
            isOver ? "bg-blue-50/50 outline outline-2 outline-blue-400 outline-offset-4" : ""
          }`}
        >
          {blocks.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20">
              <div 
                className={`flex items-center justify-center px-12 py-16 transition-colors ${
                  isOver 
                    ? "border-2 border-solid border-[#90b0d0] bg-[#89CFF0]/40" 
                    : "border-2 border-dashed border-[#b3b3e6]"
                }`}
                style={isOver ? {} : {
                  background: `repeating-conic-gradient(#f9f9f9 0% 25%, transparent 0% 50%) 50% / 20px 20px`
                }}
              >
                <span className="text-[#576576] font-sans text-sm">Drag items from the toolbox to here.</span>
              </div>
            </div>
          )}

          <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
            <div className="flex flex-col gap-1 items-start">
              {blocks.map((block) => (
                <BlockRenderer key={block.id} block={block} />
              ))}
            </div>
          </SortableContext>
        </div>
      </div>
    </div>
  );
}
