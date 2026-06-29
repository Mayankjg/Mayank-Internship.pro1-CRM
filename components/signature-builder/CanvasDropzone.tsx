"use client";

import React from "react";
import { useDroppable, useDndContext } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, horizontalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useSignatureBuilderStore } from "./store";
import { SignatureBlock } from "./types";
import { RichTextEditor } from "./RichTextEditor";
import { MessageCircle, MessageSquare, Briefcase, Camera } from "lucide-react";

function BlockRenderer({ block, nested = false }: { block: SignatureBlock; nested?: boolean }) {
  const { selectedId, selectBlock } = useSignatureBuilderStore();
  const { active: globalDragActive } = useDndContext();
  const isSelected = selectedId === block.id;

  const isContainerOnly = block.type === "column" || block.type === "table_cell" || block.type === "table_row";
  const isGroup        = block.type === "group";
  const isTable        = block.type === "table";
  const isTableCell    = block.type === "table_cell";
  const isTableRow     = block.type === "table_row";
  const isRow          = block.type === "row";

  // Build an inline style object from block.style, only including explicitly-set
  // values. Undefined values are omitted so that CSS inheritance works naturally
  // from the root signature container down through table → table_cell → content.
  const blockStyle = (s: SignatureBlock["style"]): React.CSSProperties => {
    const obj: React.CSSProperties = {};
    if (s.fontFamily)      obj.fontFamily      = s.fontFamily;
    if (s.fontSize)        obj.fontSize        = `${s.fontSize}pt`;
    if (s.color)           obj.color           = s.color;
    if (s.lineHeight)      obj.lineHeight      = `${s.lineHeight}pt`;
    if (s.backgroundColor) obj.backgroundColor = s.backgroundColor;
    if (s.textAlign)       obj.textAlign       = s.textAlign as any;
    if (s.fontWeight)      obj.fontWeight      = s.fontWeight;
    if (s.verticalAlign)   obj.verticalAlign   = s.verticalAlign;
    if (s.width)           obj.width           = s.width as any;
    // Padding
    if (s.paddingTop    !== undefined) obj.paddingTop    = `${s.paddingTop}px`;
    if (s.paddingBottom !== undefined) obj.paddingBottom = `${s.paddingBottom}px`;
    if (s.paddingLeft   !== undefined) obj.paddingLeft   = `${s.paddingLeft}px`;
    if (s.paddingRight  !== undefined) obj.paddingRight  = `${s.paddingRight}px`;
    if (s.paddingAll !== undefined && s.paddingAllSame) {
      obj.padding = `${s.paddingAll}px`;
    }
    // Border
    if (s.borderStyle && s.borderStyle !== "none") {
      if (s.borderAllSame !== false) {
        obj.border = `${s.borderWidth ?? 0}px ${s.borderStyle} ${s.borderColor ?? "#000000"}`;
      } else {
        if (s.borderLeftStyle   && s.borderLeftStyle   !== "none") obj.borderLeft   = `${s.borderLeftWidth ?? 0}px ${s.borderLeftStyle} ${s.borderLeftColor ?? "#000000"}`;
        if (s.borderRightStyle  && s.borderRightStyle  !== "none") obj.borderRight  = `${s.borderRightWidth ?? 0}px ${s.borderRightStyle} ${s.borderRightColor ?? "#000000"}`;
        if (s.borderTopStyle    && s.borderTopStyle    !== "none") obj.borderTop    = `${s.borderTopWidth ?? 0}px ${s.borderTopStyle} ${s.borderTopColor ?? "#000000"}`;
        if (s.borderBottomStyle && s.borderBottomStyle !== "none") obj.borderBottom = `${s.borderBottomWidth ?? 0}px ${s.borderBottomStyle} ${s.borderBottomColor ?? "#000000"}`;
      }
    }
    return obj;
  };

  const sortable = useSortable({
    id: block.id,
    data: { type: "block", block },
    disabled: isContainerOnly,
  });

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = sortable;

  const { setNodeRef: setLeftNodeRef,   isOver: isLeftOver   } = useDroppable({ id: `edge-left-${block.id}`,   data: { type: "edge", position: "left",   blockId: block.id } });
  const { setNodeRef: setRightNodeRef,  isOver: isRightOver  } = useDroppable({ id: `edge-right-${block.id}`,  data: { type: "edge", position: "right",  blockId: block.id } });
  const { setNodeRef: setTopNodeRef,    isOver: isTopOver    } = useDroppable({ id: `edge-top-${block.id}`,    data: { type: "edge", position: "top",    blockId: block.id } });
  const { setNodeRef: setBottomNodeRef, isOver: isBottomOver } = useDroppable({ id: `edge-bottom-${block.id}`, data: { type: "edge", position: "bottom", blockId: block.id } });

  // Explicit width/height from the Size panel (undefined = auto)
  const explicitWidth  = block.style.width  && block.style.width  !== "auto" ? block.style.width  : undefined;
  const explicitHeight = block.style.height && block.style.height !== "auto" ? block.style.height : undefined;

  // If the stored value is a plain number string like "200", add "px".
  // Handles "200" → "200px", "50%" → "50%", "auto" → undefined (above)
  const toPixels = (val: string | number | undefined): string | undefined => {
    if (val === undefined) return undefined;
    const n = Number(val);
    if (!isNaN(n) && String(val).trim() !== "") return `${n}px`;
    return String(val); // already has units e.g. "50%", "10em"
  };

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    // Apply explicit pixel sizes; if not set, let the className (w-full / w-fit) control it
    ...(explicitWidth  ? { width:  toPixels(explicitWidth)  } : {}),
    ...(explicitHeight ? { height: toPixels(explicitHeight) } : {}),
  };

  // ─── TABLE ROW (no border — purely structural, lays cells in a flex row) ─────
  if (isTableRow) {
    return (
      <div className="flex w-full" style={blockStyle(block.style)}>
        {block.children.map((cell) => <BlockRenderer key={cell.id} block={cell} />)}
      </div>
    );
  }

  // ─── TABLE CELL (green border) ────────────────────────────────────────────────
  if (isTableCell) {
    return (
      <div
        ref={setNodeRef}
        style={{ flex: 1, minWidth: 0, ...blockStyle(block.style) }}
        className={`group/cell relative border border-solid min-h-[40px] p-1 transition-colors ${
          isSelected
            ? "border-green-500 bg-green-50/20"
            : globalDragActive
            ? "border-green-400 bg-green-50/10"   // whole cell glows when something is being dragged
            : "border-[#4ade80] hover:border-green-500"
        }`}
        onClick={(e) => { e.stopPropagation(); selectBlock(block.id); }}
      >
        {/* TABLE CELL label badge */}
        <span className={`pointer-events-none absolute -bottom-[20px] left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-b-md px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white transition-opacity ${
          isSelected ? "opacity-100 bg-green-500" : "opacity-0 group-hover/cell:opacity-100 bg-green-400"
        }`}>
          TABLE CELL
        </span>

        {/* No edge drop zones on table cells — dropping always goes INSIDE the cell.
            Row / column insertion is handled via the "Rows & Columns" properties panel. */}

        <SortableContext items={block.children.map((b) => b.id)} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col min-h-[30px]" id={block.id}>
            {block.children.map((child) => <BlockRenderer key={child.id} block={child} nested={true} />)}
          </div>
        </SortableContext>
      </div>
    );
  }

  // ─── LAYOUT COLUMN (red border, cannot be dragged) ────────────────────────────
  if (block.type === "column") {
    return (
      <div
        ref={setNodeRef}
        style={{ width: block.style.width }}
        className={`group/col relative border border-solid min-h-[40px] p-1 transition-colors ${
          isSelected
            ? "border-blue-500 bg-blue-50/20"
            : "border-[#e0b0a0] hover:border-[#d09080]"
        }`}
        onClick={(e) => { e.stopPropagation(); selectBlock(block.id); }}
      >
        {globalDragActive && !isDragging && (
          <>
            <div ref={setTopNodeRef}    className="absolute left-[5%] right-[5%] top-0 h-[15%] z-20" />
            <div ref={setBottomNodeRef} className="absolute left-[5%] right-[5%] bottom-0 h-[15%] z-20" />
            <div ref={setLeftNodeRef}   className="absolute left-0 top-[5%] bottom-[5%] w-[15%] z-20" />
            <div ref={setRightNodeRef}  className="absolute right-0 top-[5%] bottom-[5%] w-[15%] z-20" />
            {isTopOver    && <div className="absolute inset-x-0 top-0 h-1/2 bg-[#e0b0a0]/30 border-t-[3px] border-[#d09080] z-10 pointer-events-none" />}
            {isBottomOver && <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[#e0b0a0]/30 border-b-[3px] border-[#d09080] z-10 pointer-events-none" />}
            {isLeftOver   && <div className="absolute inset-y-0 left-0 w-1/2 bg-[#e0b0a0]/30 border-l-[3px] border-[#d09080] z-10 pointer-events-none" />}
            {isRightOver  && <div className="absolute inset-y-0 right-0 w-1/2 bg-[#e0b0a0]/30 border-r-[3px] border-[#d09080] z-10 pointer-events-none" />}
          </>
        )}
        <SortableContext items={block.children.map((b) => b.id)} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col min-h-[30px]" id={block.id}>
            {block.children.map((child) => <BlockRenderer key={child.id} block={child} />)}
          </div>
        </SortableContext>
      </div>
    );
  }

  // ─── Border + label config per block type ─────────────────────────────────────
  const getBorderClasses = () => {
    if (isSelected) return "border-blue-500 bg-blue-50/20";
    if (isTable)  return "border-[#eab308] hover:border-yellow-500";   // yellow
    if (isRow)    return "border-[#8ca1d8] hover:border-[#7c91c8]";    // indigo
    return "border-[#a0b0d0] hover:border-[#8ca1d8]";                  // slate-blue
  };

  const getLabel = () => {
    if (isTable) return "TABLE";
    if (isRow)   return "ROW";
    return null;
  };

  const getLabelBg = () => {
    if (isTable) return isSelected ? "bg-yellow-500" : "bg-yellow-400";
    return isSelected ? "bg-indigo-500" : "bg-indigo-400";
  };

  const label = getLabel();

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`group relative border border-solid cursor-grab active:cursor-grabbing ${
        // For table/row: full width at root level; compact (w-fit) when nested inside a cell
        isTable ? (explicitWidth ? "block p-1" : nested ? "block p-1 w-fit" : "w-full block p-1") :
        isRow   ? "w-full block p-1" :
        "w-fit inline-block min-w-[50px] m-[1px]"
      } ${getBorderClasses()}`}
      onClick={(e) => { e.stopPropagation(); selectBlock(block.id); }}
    >
      {/* Floating type label badge */}
      {label && (
        <span className={`pointer-events-none absolute -bottom-[20px] left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-b-md px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white transition-opacity ${
          isSelected ? `opacity-100 ${getLabelBg()}` : `opacity-0 group-hover:opacity-100 ${getLabelBg()}`
        }`}>
          {label}
        </span>
      )}

      {/* Edge Drop Zones & Visual Overlays */}
      {globalDragActive && !isDragging && !isGroup && (
        <>
          <div ref={setTopNodeRef}    className="absolute left-[15%] right-[15%] top-0 h-[25%] z-30" />
          <div ref={setBottomNodeRef} className="absolute left-[15%] right-[15%] bottom-0 h-[25%] z-30" />
          <div ref={setLeftNodeRef}   className="absolute left-0 top-[15%] bottom-[15%] w-[25%] z-30" />
          <div ref={setRightNodeRef}  className="absolute right-0 top-[15%] bottom-[15%] w-[25%] z-30" />
          {isTopOver    && <div className="absolute inset-x-0 top-0 h-1/2 bg-[#89CFF0]/50 border-t-[3px] border-blue-500 z-20 pointer-events-none" />}
          {isBottomOver && <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[#89CFF0]/50 border-b-[3px] border-blue-500 z-20 pointer-events-none" />}
          {isLeftOver   && <div className="absolute inset-y-0 left-0 w-1/2 bg-[#89CFF0]/50 border-l-[3px] border-blue-500 z-20 pointer-events-none" />}
          {isRightOver  && <div className="absolute inset-y-0 right-0 w-1/2 bg-[#89CFF0]/50 border-r-[3px] border-blue-500 z-20 pointer-events-none" />}
        </>
      )}

      <div
        className={isRow || (isTable && !nested) || block.type === "column" ? "w-full" : "w-fit"}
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
                {link.network === "facebook"  && <MessageCircle size={24} />}
                {link.network === "twitter"   && <MessageSquare size={24} />}
                {link.network === "linkedin"  && <Briefcase size={24} />}
                {link.network === "instagram" && <Camera size={24} />}
              </a>
            ))}
            {(!block.socialLinks || block.socialLinks.filter(l => l.enabled).length === 0) && (
              <div className="text-xs text-slate-400 italic">No social networks enabled.</div>
            )}
          </div>
        )}
        {block.type === "divider" && <hr className="border-slate-300 my-1" />}

        {/* TABLE: yellow outline, renders its table_row children */}
        {isTable && (
          <div className="flex flex-col w-full" style={blockStyle(block.style)}>
            {block.children.map((row) => <BlockRenderer key={row.id} block={row} />)}
          </div>
        )}

        {/* LAYOUT ROW: renders its column/cell children in a flex row */}
        {isRow && (
          <div className="flex w-full">
            {block.children.map((col) => <BlockRenderer key={col.id} block={col} />)}
          </div>
        )}

        {/* GROUP: inline horizontal flow with red border */}
        {isGroup && (
          <div className={`relative flex flex-wrap items-center gap-1 border border-solid border-[#e0b0a0] p-1 transition-colors ${isSelected ? "border-blue-500 bg-blue-50/20" : "hover:border-[#d09080]"}` }>
            {globalDragActive && !isDragging && (
              <>
                <div ref={setTopNodeRef}    className="absolute left-[5%] right-[5%] top-0 h-[15%] z-20" />
                <div ref={setBottomNodeRef} className="absolute left-[5%] right-[5%] bottom-0 h-[15%] z-20" />
                <div ref={setLeftNodeRef}   className="absolute left-0 top-[5%] bottom-[5%] w-[15%] z-20" />
                <div ref={setRightNodeRef}  className="absolute right-0 top-[5%] bottom-[5%] w-[15%] z-20" />
                {isTopOver    && <div className="absolute inset-x-0 top-0 h-1/2 bg-slate-300/30 border-t-[3px] border-slate-400 z-10 pointer-events-none" />}
                {isBottomOver && <div className="absolute inset-x-0 bottom-0 h-1/2 bg-slate-300/30 border-b-[3px] border-slate-400 z-10 pointer-events-none" />}
                {isLeftOver   && <div className="absolute inset-y-0 left-0 w-1/2 bg-slate-300/30 border-l-[3px] border-slate-400 z-10 pointer-events-none" />}
                {isRightOver  && <div className="absolute inset-y-0 right-0 w-1/2 bg-slate-300/30 border-r-[3px] border-slate-400 z-10 pointer-events-none" />}
              </>
            )}
            <SortableContext items={block.children.map((b) => b.id)} strategy={horizontalListSortingStrategy}>
              {block.children.map((child) => <BlockRenderer key={child.id} block={child} />)}
            </SortableContext>
          </div>
        )}

        {/* Fallback for unknown types */}
        {!["text", "image", "social", "divider", "row", "group", "column", "table", "table_row", "table_cell"].includes(block.type) && (
          <div className="flex h-8 w-full items-center justify-center bg-slate-50 text-[10px] text-slate-400 border border-dashed border-slate-300 rounded overflow-hidden px-2">
            [{block.type.replace(/_/g, " ")}]
          </div>
        )}
      </div>
    </div>
  );
}



export function CanvasDropzone() {
  const { blocks, selectBlock, globalStyle } = useSignatureBuilderStore();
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
          dir={globalStyle.rtl ? "rtl" : "ltr"}
          style={{
            fontFamily: globalStyle.fontFamily,
            fontSize: `${globalStyle.fontSize}pt`,
            color: globalStyle.color,
            lineHeight: globalStyle.lineHeight === "normal" ? "normal" : `${globalStyle.lineHeight}pt`,
            backgroundColor: globalStyle.backgroundColor === "transparent" || globalStyle.backgroundColor === "image" ? "transparent" : globalStyle.backgroundColor,
            backgroundImage: globalStyle.backgroundColor === "image" && globalStyle.backgroundImageUrl ? `url(${globalStyle.backgroundImageUrl})` : "none",
            backgroundSize: "cover",
            backgroundPosition: "center",
            textAlign: globalStyle.textAlign === "Inherit" ? undefined : globalStyle.textAlign.toLowerCase() as any,
          }}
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
            <div className={`flex flex-col gap-1 border border-solid border-[#8ca1d8] p-2 min-h-[100px] ${
              globalStyle.horizontalAlign === "Center" ? "items-center" :
              globalStyle.horizontalAlign === "Right" ? "items-end" :
              globalStyle.horizontalAlign === "Stretch" ? "items-stretch" :
              "items-start"
            }`}>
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
