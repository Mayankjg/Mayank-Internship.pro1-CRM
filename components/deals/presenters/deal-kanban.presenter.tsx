"use client";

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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import type { Deal } from "@/types/deal";

interface DealKanbanPresenterProps {
  filteredDeals: Deal[];
  deals: Deal[];
  stages: { id: string; name: string }[];
  draggedDealId: string | null;
  onDragStart: (event: DragStartEvent) => void;
  onDragEnd: (event: DragEndEvent) => void;
  openEditModal: (deal: Deal) => void;
  triggerDelete: (id: string) => void;
}

const formatINR = (value: number) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value) + " INR";
};

export function DealKanbanPresenter({
  filteredDeals,
  deals,
  stages,
  draggedDealId,
  onDragStart,
  onDragEnd,
  openEditModal,
  triggerDelete,
}: DealKanbanPresenterProps) {
  return (
    <DndContext onDragStart={onDragStart} onDragEnd={onDragEnd}>
      <div className="flex flex-row overflow-x-auto gap-4 items-start w-full pb-4 kanban-scrollbar">
        {stages.map((stage) => {
          const stageDeals = filteredDeals.filter(
            (deal) => deal.stageId === stage.id
          );
          return (
            <KanbanColumn
              key={stage.id}
              stageId={stage.id}
              stageName={stage.name}
              deals={stageDeals}
              openEditModal={openEditModal}
              triggerDelete={triggerDelete}
              activeId={draggedDealId}
            />
          );
        })}
      </div>
      <DragOverlay>
        {draggedDealId ? (
          <KanbanCardOverlay
            deal={deals.find((d) => d.id === draggedDealId)!}
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

// Sub-components

interface KanbanCardProps {
  deal: Deal;
  openEditModal: (deal: Deal) => void;
  triggerDelete: (id: string) => void;
  isDragged: boolean;
}

function KanbanCard({
  deal,
  openEditModal,
  triggerDelete,
  isDragged,
}: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: deal.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`bg-white border border-slate-200 p-4 rounded-xl shadow hover:shadow-md transition-all flex flex-col gap-3 group cursor-grab active:cursor-grabbing ${
        isDragging || isDragged
          ? "opacity-40 border-dashed border-primary/30"
          : ""
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <button
          onClick={(e) => {
            e.stopPropagation();
            openEditModal(deal);
          }}
          onPointerDown={(e) => e.stopPropagation()}
          className="font-bold text-slate-800 text-left hover:underline break-words cursor-pointer"
        >
          {deal.title}
        </button>

        {/* Quick action bar */}
        <div
          className="opacity-0 group-hover:opacity-100 flex gap-1 transition-all"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={(e) => {
              e.stopPropagation();
              openEditModal(deal);
            }}
            className="cursor-pointer"
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={(e) => {
              e.stopPropagation();
              triggerDelete(deal.id);
            }}
            className="text-destructive hover:text-destructive cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Amount */}
      <div className="text-sm font-medium">
        {formatINR(deal.amount)}
      </div>

      <div className="flex flex-col gap-1 text-[11px] text-slate-500 mt-1 border-t border-slate-50 pt-2">
        <div className="flex justify-between">
          <span>Contact:</span>
          <span className="font-semibold text-slate-700">
            {deal.contact}
          </span>
        </div>
        <div className="flex justify-between">
          <span>Last Updated:</span>
          <span className="font-semibold text-slate-700">
            {deal.lastUpdated}
          </span>
        </div>
      </div>

      {/* Status Bar */}
      <div className="flex items-center justify-between border-t border-slate-50 pt-2.5 mt-1">
        <Badge variant="prospect">
          {deal.status}
        </Badge>
      </div>
    </div>
  );
}

interface KanbanColumnProps {
  stageId: string;
  stageName: string;
  deals: Deal[];
  openEditModal: (deal: Deal) => void;
  triggerDelete: (id: string) => void;
  activeId: string | null;
}

function KanbanColumn({
  stageId,
  stageName,
  deals,
  openEditModal,
  triggerDelete,
  activeId,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: stageId,
  });

  const totalAmount = deals.reduce((sum, d) => sum + d.amount, 0);

  return (
    <div
      ref={setNodeRef}
      className={`w-[330px] shrink-0 border rounded-2xl p-4 flex flex-col gap-3 min-h-[500px] transition-all duration-200 shadow-sm ${
        isOver
          ? "bg-slate-100/80 border-primary/50 ring-2 ring-primary/10 shadow-md"
          : "bg-slate-50/70 border-slate-200/80"
      }`}
    >
      {/* Column Title and Stats */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-200/50">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-800">
            {stageName}
          </span>
          <span className="text-[10px] font-semibold bg-slate-200/60 text-slate-600 px-2 py-0.5 rounded-full">
            {deals.length}
          </span>
        </div>
        <span className="text-xs font-semibold text-primary/80 font-mono">
          ₹{totalAmount.toLocaleString("en-IN")}
        </span>
      </div>

      {/* Cards List */}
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

function KanbanCardOverlay({ deal }: { deal: Deal }) {
  return (
    <div
      className="bg-white border border-slate-200 p-4 rounded-xl shadow-md flex flex-col gap-3 cursor-grabbing w-[298px] opacity-90 border-primary"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="font-bold text-slate-800 text-left break-words">
          {deal.title}
        </span>
      </div>

      {/* Amount */}
      <div className="text-sm font-medium">
        {formatINR(deal.amount)}
      </div>

      <div className="flex flex-col gap-1 text-[11px] text-slate-500 mt-1 border-t border-slate-50 pt-2">
        <div className="flex justify-between">
          <span>Contact:</span>
          <span className="font-semibold text-slate-700">
            {deal.contact}
          </span>
        </div>
        <div className="flex justify-between">
          <span>Last Updated:</span>
          <span className="font-semibold text-slate-700">
            {deal.lastUpdated}
          </span>
        </div>
      </div>

      {/* Status Bar */}
      <div className="flex items-center justify-between border-t border-slate-50 pt-2.5 mt-1">
        <Badge variant="prospect">
          {deal.status}
        </Badge>
      </div>
    </div>
  );
}