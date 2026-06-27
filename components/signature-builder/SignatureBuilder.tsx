"use client";

import React, { useState } from "react";
import { DndContext, DragEndEvent, closestCenter, DragOverlay, DragStartEvent } from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { SidebarPalette, PALETTE_GROUPS } from "./SidebarPalette";
import { CanvasDropzone } from "./CanvasDropzone";
import { PropertiesPanel } from "./PropertiesPanel";
import { CommandBar } from "./CommandBar";
import { useSignatureBuilderStore } from "./store";
import { SignatureBlock, BlockType } from "./types";

function generateId() {
  return Math.random().toString(36).substr(2, 9);
}

const getDefaultContent = (type: BlockType): string => {
  switch (type) {
    case "text": return "Your text here!";
    case "image": return "https://via.placeholder.com/150";
    case "personal_fields": return "<strong>{DisplayName}</strong><br />{JobTitle}";
    case "contact_fields": return "{Telephone} | {Mobile}";
    case "address_fields": return "{StreetAddress}, {City} {State} {Zip}";
    case "all_fields": return "<strong>{DisplayName}</strong><br />{JobTitle}<br />{Telephone} | {Mobile}<br />{StreetAddress}, {City}";
    case "disclaimer": return "<p style='font-size:10px;color:#888;'>This email and any attachments are confidential and intended solely for the use of the individual or entity to whom they are addressed.</p>";
    default: return "";
  }
};

export function SignatureBuilder() {
  const { blocks, setBlocks, addBlock, selectBlock } = useSignatureBuilderStore();
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [activeDragType, setActiveDragType] = useState<BlockType | null>(null);

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    setActiveDragId(active.id as string);
    setActiveDragType(active.data.current?.type as BlockType);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDragId(null);
    setActiveDragType(null);

    if (!over) return;

    // Handle dragging from palette to canvas
    if (String(active.id).startsWith("palette-")) {
      let type = active.data.current?.type as BlockType;
      if (!type) return;

      // Transform specific field types into text blocks with predefined content
      const content = getDefaultContent(type);
      if (["address_fields", "personal_fields", "contact_fields", "all_fields", "disclaimer"].includes(type)) {
        type = "text";
      }

      const newId = generateId();
      let children: SignatureBlock[] = [];
      
      const createRow = (widths: number[]) => ({
        id: `row-${generateId()}`,
        type: "row" as BlockType,
        content: "",
        style: { 
          fontFamily: "Arial, sans-serif",
          color: "#333333",
          layout: widths.join("-") 
        },
        children: widths.map(w => ({
          id: `col-${generateId()}`,
          type: "column" as BlockType,
          content: "",
          style: { width: `${w}%`, fontFamily: "Arial, sans-serif", color: "#333333" },
          children: []
        }))
      });

      if (type.startsWith("table_")) {
        const t = type;
        type = "column"; // Root container for most tables
        
        if (t === "table_1x2") children = [createRow([100]), createRow([100])];
        else if (t === "table_1x3") children = [createRow([100]), createRow([100]), createRow([100])];
        else if (t === "table_1x4") children = [createRow([100]), createRow([100]), createRow([100]), createRow([100])];
        else if (t === "table_2x1") { type = "row"; children = createRow([50, 50]).children; }
        else if (t === "table_3x1") { type = "row"; children = createRow([33, 33, 34]).children; }
        else if (t === "table_4x1") { type = "row"; children = createRow([25, 25, 25, 25]).children; }
        else if (t === "table_2x2") children = [createRow([50, 50]), createRow([50, 50])];
        else if (t === "table_t_left") { type = "row"; children = createRow([30, 70]).children; } // Left narrow
        else if (t === "table_t_top") children = [createRow([100]), createRow([50, 50])];
        else if (t === "table_t_right") { type = "row"; children = createRow([70, 30]).children; } // Right narrow
        else if (t === "table_t_bottom") children = [createRow([50, 50]), createRow([100])];
        else if (t === "table_h") children = [createRow([100]), createRow([50, 50]), createRow([100])];
        else if (t === "table_custom") { type = "row"; children = createRow([100]).children; }
      } else if (type === "row") {
        children = createRow([50, 50]).children;
      }

      const newBlock: SignatureBlock = {
        id: `block-${newId}`,
        type,
        content,
        style: {
          fontFamily: "Arial, sans-serif",
          fontSize: type === "text" ? 14 : undefined,
          color: "#333333",
          layout: type === "row" ? "50-50" : undefined,
        },
        children,
        socialLinks: type === "social" ? [
          { network: "linkedin", url: "https://www.linkedin.com/", enabled: true },
          { network: "twitter", url: "https://www.twitter.com/", enabled: true },
          { network: "instagram", url: "https://www.instagram.com/", enabled: true },
          { network: "facebook", url: "https://www.facebook.com/", enabled: true }
        ] : undefined
      };

      // Determine where to add it
      if (over.id === "canvas") {
        addBlock(newBlock);
      } else {
        // Find if over is a container or item and insert using moveBlock after adding
        // Since it's a new item, we add it, then move it.
        addBlock(newBlock);
        // Wait for it to be added, but Zustand is sync
        useSignatureBuilderStore.getState().moveBlock(newBlock.id, over.id as string);
      }
      
      selectBlock(newBlock.id);
      return;
    }

    // Handle sorting inside the canvas or between columns
    if (active.id !== over.id) {
      useSignatureBuilderStore.getState().moveBlock(active.id as string, over.id as string);
    }
  };

  return (
    <div className="flex flex-col h-full w-full space-y-4">
      <CommandBar />
      <div className="flex h-[calc(100vh-160px)] w-full overflow-hidden border rounded-xl bg-white shadow-sm">
        <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd} collisionDetection={closestCenter}>
          <SidebarPalette />
          <CanvasDropzone />
          <PropertiesPanel />

          <DragOverlay>
            {activeDragId && activeDragType ? (() => {
              const item = PALETTE_GROUPS.flatMap(g => g.items).find(i => i.type === activeDragType);
              return (
                <div 
                  className="flex flex-col items-center justify-center gap-2 rounded-md border border-slate-300 bg-white/90 p-3 text-slate-700 shadow-xl"
                  style={{ width: '120px', transform: 'rotate(-3deg)' }}
                >
                  {item?.icon}
                  <span className="text-[11px] font-medium text-center leading-tight">{item?.label || activeDragType}</span>
                </div>
              );
            })() : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
}
