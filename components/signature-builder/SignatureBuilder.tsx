"use client";

import React, { useState } from "react";
import { DndContext, DragEndEvent, closestCenter, DragOverlay, DragStartEvent, useSensor, useSensors, PointerSensor } from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { SidebarPalette, PALETTE_GROUPS } from "./SidebarPalette";
import { CanvasDropzone } from "./CanvasDropzone";
import { PropertiesPanel } from "./PropertiesPanel";
import { CommandBar } from "./CommandBar";
import { ImageModal } from "./ImageModal";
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
  const [imageModalBlockId, setImageModalBlockId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  );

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
      
      const createTableRow = (widths: number[]) => ({
        id: `trow-${generateId()}`,
        type: "table_row" as BlockType,   // ← no visible border, purely structural
        content: "",
        style: { layout: widths.join("-") },
        children: widths.map(w => ({
          id: `tcell-${generateId()}`,
          type: "table_cell" as BlockType,   // ← distinct green cell
          content: "",
          style: { width: `${w}%` },
          children: []
        }))
      });

      if (type.startsWith("table_")) {
        const t = type;
        type = "table";  // ← always a TABLE root (yellow border)

        if (t === "table_1x2") children = [createTableRow([100]), createTableRow([100])];
        else if (t === "table_1x3") children = [createTableRow([100]), createTableRow([100]), createTableRow([100])];
        else if (t === "table_1x4") children = [createTableRow([100]), createTableRow([100]), createTableRow([100]), createTableRow([100])];
        else if (t === "table_2x1") children = [createTableRow([50, 50])];
        else if (t === "table_3x1") children = [createTableRow([33, 33, 34])];
        else if (t === "table_4x1") children = [createTableRow([25, 25, 25, 25])];
        else if (t === "table_2x2") children = [createTableRow([50, 50]), createTableRow([50, 50])];
        else if (t === "table_t_left") children = [createTableRow([30, 70])];
        else if (t === "table_t_top") children = [createTableRow([100]), createTableRow([50, 50])];
        else if (t === "table_t_right") children = [createTableRow([70, 30])];
        else if (t === "table_t_bottom") children = [createTableRow([50, 50]), createTableRow([100])];
        else if (t === "table_h") children = [createTableRow([100]), createTableRow([50, 50]), createTableRow([100])];
        else if (t === "table_custom") children = [createTableRow([100])];
      } else if (type === "row") {
        children = createTableRow([50, 50]).children;
      }

      // Container blocks (table, row) should NOT have hardcoded color/font so
      // they inherit naturally from the root signature wrapper via CSS cascade.
      const isContainerBlock = ["table", "table_row", "table_cell", "row", "column", "group"].includes(type);

      const newBlock: SignatureBlock = {
        id: `block-${newId}`,
        type,
        content,
        style: isContainerBlock ? {
          // no color, no fontFamily — inherit from root
          layout: type === "row" ? "50-50" : undefined,
        } : {
          // leaf content blocks get sensible defaults
          fontFamily: "Arial, sans-serif",
          fontSize: type === "text" ? 14 : undefined,
          color: "#333333",
          layout: undefined,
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
      if (String(over.id).startsWith("edge-")) {
        const position = over.data.current?.position as "left" | "right" | "top" | "bottom";
        const targetBlockId = over.data.current?.blockId as string;
        if (position === "left" || position === "right") {
          useSignatureBuilderStore.getState().wrapInGroup(targetBlockId, newBlock, position);
        } else {
          useSignatureBuilderStore.getState().insertAdjacent(targetBlockId, newBlock, position);
        }
      } else if (over.id === "canvas") {
        addBlock(newBlock);
      } else {
        // Check if the drop target is a container (table_cell, column, group)
        const CONTAINER_TYPES = ["column", "table_cell", "group"];
        const findBlockById = (blocks: SignatureBlock[], id: string): SignatureBlock | null => {
          for (const b of blocks) {
            if (b.id === id) return b;
            if (b.children) { const f = findBlockById(b.children, id); if (f) return f; }
          }
          return null;
        };
        const overBlock = findBlockById(useSignatureBuilderStore.getState().blocks, over.id as string);
        if (overBlock && CONTAINER_TYPES.includes(overBlock.type)) {
          // Drop INSIDE the container as a child
          addBlock(newBlock, overBlock.id);
        } else {
          // Drop near a sibling — add to root then reorder
          addBlock(newBlock);
          useSignatureBuilderStore.getState().moveBlock(newBlock.id, over.id as string);
        }
      }
      selectBlock(newBlock.id);
      
      if (["image", "logo", "banner"].includes(type)) {
        setImageModalBlockId(newBlock.id);
      }
      
      return;
    }

    // Handle moving existing blocks
    if (active.id !== over.id) {
      if (String(over.id).startsWith("edge-")) {
        const position = over.data.current?.position as "left" | "right" | "top" | "bottom";
        const targetBlockId = over.data.current?.blockId as string;
        
        // Find the active block
        const store = useSignatureBuilderStore.getState();
        const findBlock = (blocks: SignatureBlock[], id: string): SignatureBlock | null => {
          for (const b of blocks) {
            if (b.id === id) return b;
            if (b.children) {
              const f = findBlock(b.children, id);
              if (f) return f;
            }
          }
          return null;
        };
        const activeBlock = findBlock(store.blocks, active.id as string);
        if (activeBlock) {
          if (position === "left" || position === "right") {
            store.wrapInGroup(targetBlockId, activeBlock, position);
          } else {
            store.insertAdjacent(targetBlockId, activeBlock, position);
          }
        }
      } else {
        useSignatureBuilderStore.getState().moveBlock(active.id as string, over.id as string);
      }
    }
  };

  return (
    <div className="flex flex-col h-full w-full space-y-4">
      <CommandBar />
      <div className="flex h-[calc(100vh-160px)] w-full overflow-hidden border rounded-xl bg-white shadow-sm">
        <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd} collisionDetection={closestCenter}>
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
        <ImageModal 
          blockId={imageModalBlockId} 
          onClose={() => setImageModalBlockId(null)} 
        />
      </div>
    </div>
  );
}
