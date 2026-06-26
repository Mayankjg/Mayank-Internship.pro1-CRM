"use client";

import { formatAppDateTime } from "@/lib/utils/date-time";
import React from "react";
import {
  DndContext,
  useDroppable,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import type { UIDeal } from "@/types";
import type { DealStage } from "@/types";

interface DealKanbanPresenterProps {
  filteredDeals: UIDeal[];
  deals:         UIDeal[];
  stages:        readonly DealStage[];
  draggedDealId: string | null;
  onDragStart:   (event: DragStartEvent) => void;
  onDragEnd:     (event: DragEndEvent) => void;
  openEditModal?: (deal: UIDeal) => void;
  triggerDelete?: (id: string) => void;
  canDrag?: boolean;
}

const formatINR = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style:                "currency",
    currency:             "INR",
    maximumFractionDigits: 0,
  }).format(value) + " INR";

const stageLabel = (stage: DealStage) =>
  stage.charAt(0).toUpperCase() + stage.slice(1);

export function DealKanbanPresenter({
  filteredDeals,
  deals,
  stages,
  draggedDealId,
  onDragStart,
  onDragEnd,
  openEditModal,
  triggerDelete,
  canDrag = true,
}: DealKanbanPresenterProps) {
  return (
    <DndContext onDragStart={canDrag ? onDragStart : undefined} onDragEnd={canDrag ? onDragEnd : undefined}>
      <div className="flex flex-row overflow-x-auto gap-4 items-start w-full pb-4 kanban-scrollbar">
        {stages.map((stage) => {
          const stageDeals = filteredDeals.filter((deal) => deal.stage === stage);
          return (
            <KanbanColumn
              key={stage}
              stage={stage}
              deals={stageDeals}
              openEditModal={openEditModal}
              triggerDelete={triggerDelete}
              activeId={draggedDealId}
              canDrag={canDrag}
            />
          );
        })}
      </div>
      <DragOverlay>
        {draggedDealId ? (
          <KanbanCardOverlay deal={deals.find((d) => d.id === draggedDealId)!} />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

// ─── KanbanCard ───────────────────────────────────────────────────────────────

interface KanbanCardProps {
  deal:          UIDeal;
  openEditModal?: (deal: UIDeal) => void;
  triggerDelete?: (id: string) => void;
  canDrag?: boolean;
  isDragged:     boolean;
}

function KanbanCard({ deal, openEditModal, triggerDelete, isDragged, canDrag }: KanbanCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: deal.id, disabled: !canDrag });

  const style = { transform: CSS.Transform.toString(transform), transition };
  const { date: updatedDate, time: updatedTime } = formatAppDateTime(deal.updated_at);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(canDrag ? attributes : {})}
      {...(canDrag ? listeners : {})}
      className={`bg-white border border-slate-200 p-4 rounded-xl shadow hover:shadow-md transition-all flex flex-col gap-3 group ${canDrag ? "cursor-grab active:cursor-grabbing" : "cursor-default"} ${
        isDragging || isDragged ? "opacity-40 border-dashed border-primary/30" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        {openEditModal ? (
          <button
            onClick={(e) => { e.stopPropagation(); openEditModal(deal); }}
            onPointerDown={(e) => e.stopPropagation()}
            className="font-bold text-slate-800 text-left hover:underline break-words cursor-pointer"
          >
            {deal.title}
          </button>
        ) : (
          <span className="font-bold text-slate-800 text-left break-words">{deal.title}</span>
        )}

        {(openEditModal || triggerDelete) && (
        <div
          className="opacity-0 group-hover:opacity-100 flex gap-1 transition-all"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          {openEditModal && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={(e) => { e.stopPropagation(); openEditModal(deal); }}
            className="cursor-pointer"
          >
            <Pencil className="h-4 w-4" />
          </Button>
          )}
          {triggerDelete && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={(e) => { e.stopPropagation(); triggerDelete(deal.id); }}
            className="text-destructive hover:text-destructive cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
          )}
        </div>
        )}
      </div>

      <div className="text-sm font-medium">{formatINR(deal.value)}</div>

      <div className="flex flex-col gap-1 text-[11px] text-slate-500 mt-1 border-t border-slate-50 pt-2">
        <div className="flex justify-between">
          <span>Contact:</span>
          <span className="font-semibold text-slate-700">
            {deal.contact_name ?? "—"}
          </span>
        </div>
        <div className="flex justify-between">
          <span>Last Updated:</span>
          <span className="font-semibold text-slate-700">{updatedDate}{updatedTime ? ` ${updatedTime}` : ""}</span>
        </div>
      </div>
    </div>
  );
}

// ─── KanbanColumn ─────────────────────────────────────────────────────────────

interface KanbanColumnProps {
  stage:         DealStage;
  deals:         UIDeal[];
  openEditModal?: (deal: UIDeal) => void;
  triggerDelete?: (id: string) => void;
  canDrag?: boolean;
  activeId:      string | null;
}

function KanbanColumn({ stage, deals, openEditModal, triggerDelete, activeId, canDrag }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });

  const totalAmount = deals.reduce((sum, d) => sum + d.value, 0);

  return (
    <div
      ref={setNodeRef}
      className={`w-[330px] shrink-0 border rounded-2xl p-4 flex flex-col gap-3 min-h-[500px] transition-all duration-200 shadow-sm ${
        isOver
          ? "bg-slate-100/80 border-primary/50 ring-2 ring-primary/10 shadow-md"
          : "bg-slate-50/70 border-slate-200/80"
      }`}
    >
      <div className="flex items-center justify-between pb-2 border-b border-slate-200/50">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-800">{stageLabel(stage)}</span>
          <span className="text-[10px] font-semibold bg-slate-200/60 text-slate-600 px-2 py-0.5 rounded-full">
            {deals.length}
          </span>
        </div>
        <span className="text-xs font-semibold text-primary/80 font-mono">
          ₹{totalAmount.toLocaleString("en-IN")}
        </span>
      </div>

      <div className="flex flex-col gap-2.5 overflow-y-auto">
        <SortableContext items={deals.map((d) => d.id)} strategy={verticalListSortingStrategy}>
          {deals.length > 0 ? (
            deals.map((deal) => (
              <KanbanCard
                key={deal.id}
                deal={deal}
                openEditModal={openEditModal}
                triggerDelete={triggerDelete}
                isDragged={activeId === deal.id}
                canDrag={canDrag}
              />
            ))
          ) : (
            <div className="text-center py-8 text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl">
              No deals here
            </div>
          )}
        </SortableContext>
      </div>
    </div>
  );
}

// ─── KanbanCardOverlay ────────────────────────────────────────────────────────

function KanbanCardOverlay({ deal }: { deal: UIDeal }) {
  const { date: updatedDate, time: updatedTime } = formatAppDateTime(deal.updated_at);

  return (
    <div className="bg-white border border-primary border-slate-200 p-4 rounded-xl shadow-md flex flex-col gap-3 cursor-grabbing w-[298px] opacity-90">
      <span className="font-bold text-slate-800 text-left break-words">{deal.title}</span>
      <div className="text-sm font-medium">{formatINR(deal.value)}</div>
      <div className="flex flex-col gap-1 text-[11px] text-slate-500 mt-1 border-t border-slate-50 pt-2">
        <div className="flex justify-between">
          <span>Contact:</span>
          <span className="font-semibold text-slate-700">{deal.contact_name ?? "—"}</span>
        </div>
        <div className="flex justify-between">
          <span>Last Updated:</span>
          <span className="font-semibold text-slate-700">{updatedDate}{updatedTime ? ` ${updatedTime}` : ""}</span>
        </div>
      </div>
    </div>
  );
}
