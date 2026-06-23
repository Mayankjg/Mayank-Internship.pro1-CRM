"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  DndContext,
  useDroppable,
  DragEndEvent,
  DragStartEvent,
  DragOverEvent,
  DragOverlay,
  closestCenter,
  pointerWithin,
  UniqueIdentifier,
  MeasuringStrategy,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Trash2, ExternalLink, Calendar, MoreHorizontal, User, Network, Plus, Edit2 } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import type { TaskData, TaskStatus } from "@/types/task";

interface TaskKanbanPresenterProps {
  tasks: TaskData[];
  filteredTasks: TaskData[];
  draggedTaskId: string | null;
  onDragStart: (event: DragStartEvent) => void;
  onDragEnd: (event: DragEndEvent) => void;
  onTaskMove?: (taskId: string, newStatus: TaskStatus) => void;
  onDeleteClick?: (id: string) => void;
  onEditClick?: (task: TaskData) => void;
  onToggleStatus?: (id: string) => void;
  teamMembers?: { id: string; name: string }[];
  onAssignTask?: (taskId: string, assignedToId: string | undefined) => void;
  onReorderTasks?: (newTasks: TaskData[]) => void;
  sections?: string[];
  onAddSection?: (name: string, index?: number) => void;
  canDrag?: boolean;
  canManageSections?: boolean;
}

const COLUMNS: TaskStatus[] = ["pending", "completed"];

const COLUMN_META: Record<TaskStatus, { bg: string; emptyBorder: string }> = {
  pending: {
    bg: "bg-slate-50/70",
    emptyBorder: "border-slate-300",
  },
  completed: {
    bg: "bg-emerald-50/40",
    emptyBorder: "border-emerald-300",
  },
};

function findColumnOfTask(items: TaskData[], id: UniqueIdentifier): TaskStatus | null {
  const task = items.find((t) => t.id === id);
  return task ? task.status : null;
}

function formatDateLikeImage(dateString: string): string {
  if (!dateString) return "";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    const day = date.getDate();
    const month = date.toLocaleString("en-US", { month: "short" });
    return `${day} ${month}`;
  } catch {
    return dateString;
  }
}

function getInitials(name?: string): string {
  if (!name) return "";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return parts[0] ? parts[0][0].toUpperCase() : "";
}

export function TaskKanbanPresenter({
  tasks,
  filteredTasks,
  draggedTaskId,
  onDragStart,
  onDragEnd,
  onTaskMove,
  onDeleteClick,
  onEditClick,
  onToggleStatus,
  teamMembers,
  onAssignTask,
  onReorderTasks,
  sections,
  onAddSection,
  canDrag = true,
  canManageSections = true,
}: TaskKanbanPresenterProps) {
  const activeSections = sections || COLUMNS;
  const [activeInsertIndex, setActiveInsertIndex] = useState<number | null>(null);
  const [items, setItems] = useState<TaskData[]>(filteredTasks);
  const isDraggingRef = useRef(false);
  const pendingMoveRef = useRef<{ taskId: string; newStatus: TaskStatus } | null>(null);

  useEffect(() => {
    if (!isDraggingRef.current) setItems(filteredTasks);
  }, [filteredTasks]);

  const collisionDetection = useCallback(
    (args: Parameters<typeof pointerWithin>[0]) => {
      const pointerHits = pointerWithin(args);
      if (pointerHits.length > 0) return pointerHits;
      return closestCenter(args);
    },
    []
  );

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      if (!canDrag) return;
      isDraggingRef.current = true;
      onDragStart(event);
    },
    [canDrag, onDragStart]
  );

  const handleDragOver = useCallback((event: DragOverEvent) => {
    if (!canDrag) return;
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const activeId = active.id;
    const overId = over.id;
    const activeColumn = findColumnOfTask(items, activeId);
    if (!activeColumn) return;

    const overIsColumn = activeSections.includes(overId as string);
    const overColumn = overIsColumn ? (overId as TaskStatus) : findColumnOfTask(items, overId);
    if (!overColumn) return;

    setItems((prev) => {
      const activeIndex = prev.findIndex((t) => t.id === activeId);
      if (activeIndex === -1) return prev;

      if (activeColumn !== overColumn) {
        const updated = [...prev];
        updated[activeIndex] = { ...updated[activeIndex], status: overColumn };
        pendingMoveRef.current = { taskId: String(activeId), newStatus: overColumn };

        if (overIsColumn) {
          return [...updated.filter((_, i) => i !== activeIndex), updated[activeIndex]];
        }

        const overIndex = updated.findIndex((t) => t.id === String(overId));
        if (overIndex === -1) return updated;
        const result = updated.filter((_, i) => i !== activeIndex);
        result.splice(overIndex, 0, updated[activeIndex]);
        return result;
      }

      if (!overIsColumn) {
        const overIndex = prev.findIndex((t) => t.id === String(overId));
        if (overIndex === -1) return prev;
        return arrayMove(prev, activeIndex, overIndex);
      }

      return prev;
    });
  }, [activeSections, canDrag, items]);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      isDraggingRef.current = false;

      if (pendingMoveRef.current && onTaskMove) {
        onTaskMove(pendingMoveRef.current.taskId, pendingMoveRef.current.newStatus);
        pendingMoveRef.current = null;
      }

      if (onReorderTasks) onReorderTasks(items);
      if (canDrag) onDragEnd(event);
    },
    [canDrag, items, onDragEnd, onReorderTasks, onTaskMove]
  );

  const handleDragCancel = useCallback(() => {
    isDraggingRef.current = false;
    pendingMoveRef.current = null;
    setItems(filteredTasks);
  }, [filteredTasks]);

  return (
    <DndContext
      collisionDetection={collisionDetection}
      measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
      onDragStart={canDrag ? handleDragStart : undefined}
      onDragOver={canDrag ? handleDragOver : undefined}
      onDragEnd={canDrag ? handleDragEnd : undefined}
      onDragCancel={canDrag ? handleDragCancel : undefined}
    >
      <div className="flex flex-col md:flex-row overflow-x-auto gap-0 items-start w-full pb-4 min-h-[500px]">
        {activeSections.map((status, index) => {
          const columnTasks = items.filter((task) => task.status === status);
          return (
            <React.Fragment key={status}>
              {canManageSections && onAddSection && activeInsertIndex === index && (
                <>
                  <AddSectionCard
                    isInline
                    onAdd={(name) => {
                      onAddSection(name, index);
                      setActiveInsertIndex(null);
                    }}
                    onCancel={() => setActiveInsertIndex(null)}
                  />
                  <div className="w-2 shrink-0" />
                </>
              )}

              <KanbanColumn
                status={status}
                tasks={columnTasks}
                onDeleteClick={onDeleteClick}
                onEditClick={onEditClick}
                onToggleStatus={onToggleStatus}
                teamMembers={teamMembers}
                onAssignTask={onAssignTask}
                canDrag={canDrag}
                canManageSections={canManageSections}
              />

              {canManageSections && onAddSection && index < activeSections.length - 1 && (
                <BetweenColumnsDivider onAddClick={() => setActiveInsertIndex(index + 1)} />
              )}
            </React.Fragment>
          );
        })}

        {canManageSections && onAddSection && (
          <>
            <div className="w-2 shrink-0" />
            {activeInsertIndex === activeSections.length ? (
              <AddSectionCard
                isInline
                onAdd={(name) => {
                  onAddSection(name, activeSections.length);
                  setActiveInsertIndex(null);
                }}
                onCancel={() => setActiveInsertIndex(null)}
              />
            ) : (
              <button
                onClick={() => setActiveInsertIndex(activeSections.length)}
                className="w-full md:w-[330px] shrink-0 h-[48px] border-2 border-dashed border-slate-200 hover:border-slate-400 hover:bg-slate-50/50 rounded-2xl flex items-center justify-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-800 transition-all cursor-pointer bg-transparent"
              >
                <Plus className="h-4 w-4" />
                Add section
              </button>
            )}
          </>
        )}
      </div>

      <DragOverlay
        adjustScale={false}
        dropAnimation={{ duration: 180, easing: "cubic-bezier(0.18, 0.67, 0.6, 1.22)" }}
      >
        {draggedTaskId ? (
          <KanbanCardOverlay task={tasks.find((task) => task.id === draggedTaskId)!} />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

interface KanbanColumnProps {
  status: string;
  tasks: TaskData[];
  onDeleteClick?: (id: string) => void;
  onEditClick?: (task: TaskData) => void;
  onToggleStatus?: (id: string) => void;
  teamMembers?: { id: string; name: string }[];
  onAssignTask?: (taskId: string, assignedToId: string | undefined) => void;
  canDrag?: boolean;
  canManageSections?: boolean;
}

function KanbanColumn({
  status,
  tasks,
  onDeleteClick,
  onEditClick,
  onToggleStatus,
  teamMembers,
  onAssignTask,
  canDrag = true,
  canManageSections = true,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const meta = COLUMN_META[status as TaskStatus] || {
    bg: "bg-slate-50/70",
    emptyBorder: "border-slate-300",
  };

  return (
    <div
      ref={setNodeRef}
      className={`
        w-full md:w-[330px] shrink-0 flex flex-col gap-3 min-h-[500px]
        rounded-2xl p-3
        transition-[background-color,box-shadow] duration-150
        ${isOver ? meta.bg : "bg-transparent"}
      `}
    >
      <div className="flex items-center justify-between pb-0.5 select-none px-1">
        <div className="flex items-baseline gap-1.5">
          <span className="text-sm font-bold text-slate-900">{status}</span>
          <span className="text-xs font-medium text-slate-400 tabular-nums">{tasks.length}</span>
        </div>
        {canManageSections && (
          <button className="text-slate-400 hover:text-slate-600 cursor-pointer p-1 rounded hover:bg-slate-100/70 transition-colors">
            <MoreHorizontal className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex flex-col gap-2 overflow-y-auto max-h-[60vh] pt-1 pb-1 px-0.5">
        <SortableContext items={tasks.map((task) => task.id)} strategy={verticalListSortingStrategy}>
          {tasks.length > 0 ? (
            tasks.map((task) => (
              <KanbanCard
                key={task.id}
                task={task}
                onDeleteClick={onDeleteClick}
                onEditClick={onEditClick}
                onToggleStatus={onToggleStatus}
                teamMembers={teamMembers}
                onAssignTask={onAssignTask}
                canDrag={canDrag}
              />
            ))
          ) : (
            <div
              className={`
                flex items-center justify-center
                text-xs rounded-xl border-2 border-dashed
                transition-all duration-150 min-h-[80px]
                ${isOver ? `${meta.emptyBorder} text-slate-500 bg-white/60` : "border-slate-200 text-slate-400"}
              `}
            >
              {isOver ? "Release to drop here" : "No tasks"}
            </div>
          )}
        </SortableContext>
      </div>
    </div>
  );
}

interface KanbanCardProps {
  task: TaskData;
  onDeleteClick?: (id: string) => void;
  onEditClick?: (task: TaskData) => void;
  onToggleStatus?: (id: string) => void;
  teamMembers?: { id: string; name: string }[];
  onAssignTask?: (taskId: string, assignedToId: string | undefined) => void;
  canDrag?: boolean;
}

function KanbanCard({
  task,
  onDeleteClick,
  onEditClick,
  onToggleStatus,
  teamMembers,
  onAssignTask,
  canDrag = true,
}: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    disabled: !canDrag,
    transition: {
      duration: 200,
      easing: "cubic-bezier(0.25, 1, 0.5, 1)",
    },
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        {...(canDrag ? attributes : {})}
        {...(canDrag ? listeners : {})}
        className="rounded-xl bg-slate-100/80 border border-slate-200/60"
        aria-hidden="true"
      >
        <div className="p-4 flex flex-col gap-3 opacity-40 pointer-events-none select-none">
          <div className="flex items-start gap-2">
            <div className="w-4 h-4 rounded border border-slate-300 shrink-0 mt-0.5 bg-slate-200" />
            <div className="flex flex-col gap-1.5 flex-1">
              <div className="h-3 bg-slate-300 rounded w-3/4" />
            </div>
          </div>
          <div className="flex items-center mt-1">
            <div className="h-2.5 bg-slate-300 rounded w-16" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(canDrag ? attributes : {})}
      {...(canDrag ? listeners : {})}
      className={`
        relative bg-white border border-slate-200/80 p-4 rounded-xl shadow-sm group
        ${canDrag ? "cursor-grab active:cursor-grabbing" : "cursor-default"}
        hover:shadow-md hover:-translate-y-px hover:border-slate-300
        transition-[transform,box-shadow,border-color] duration-150 ease-out
      `}
    >
      <div className="flex items-start justify-between gap-2">
        <div
          className="flex items-start gap-2 flex-1 min-w-0"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => event.stopPropagation()}
        >
          {onToggleStatus && (
            <Checkbox
              checked={task.status === "completed"}
              onCheckedChange={() => onToggleStatus(task.id)}
              className="mt-0.5 shrink-0"
            />
          )}
          <span
            className={`font-semibold text-slate-800 text-sm text-left break-words leading-snug ${
              task.status === "completed" ? "line-through text-slate-400" : ""
            }`}
          >
            {task.title}
          </span>
        </div>

        <div
          className="flex items-center gap-1.5 shrink-0"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => event.stopPropagation()}
        >
          {(onEditClick || onDeleteClick) && (
            <div className="opacity-0 group-hover:opacity-100 flex gap-1 transition-opacity duration-100">
              {onEditClick && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={(event) => { event.stopPropagation(); onEditClick(task); }}
                  className="text-blue-500 hover:text-blue-600 hover:bg-blue-50 h-7 w-7 rounded-md"
                >
                  <Edit2 size={13} />
                </Button>
              )}
              {onDeleteClick && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={(event) => { event.stopPropagation(); onDeleteClick(task.id); }}
                  className="text-destructive hover:text-destructive h-7 w-7 rounded-md"
                >
                  <Trash2 size={13} />
                </Button>
              )}
            </div>
          )}

          {onAssignTask ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="h-7 w-7 rounded-md flex items-center justify-center hover:bg-slate-100 transition-all cursor-pointer focus:outline-hidden active:scale-95 shrink-0 text-slate-400 hover:text-slate-600">
                  {task.assigned_to_name ? (
                    <Avatar className="h-6 w-6 text-[10px]">
                      <AvatarFallback className="bg-slate-100 text-slate-700 font-semibold text-[10px] select-none">
                        {getInitials(task.assigned_to_name)}
                      </AvatarFallback>
                    </Avatar>
                  ) : (
                    <User size={17} />
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="center" className="w-48 bg-white border border-slate-200 shadow-md rounded-lg p-1 z-50">
                <DropdownMenuItem
                  className="cursor-pointer font-medium text-slate-500 hover:bg-slate-50"
                  onClick={() => onAssignTask(task.id, undefined)}
                >
                  Unassigned
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="cursor-pointer font-medium text-slate-900 hover:bg-slate-50"
                  onClick={() => onAssignTask(task.id, "myself")}
                >
                  Myself
                </DropdownMenuItem>
                {teamMembers && teamMembers.length > 0 && <DropdownMenuSeparator className="bg-slate-100 my-1 h-px" />}
                {teamMembers?.map((member) => (
                  <DropdownMenuItem
                    key={member.id}
                    className="cursor-pointer text-slate-700 hover:bg-slate-50"
                    onClick={() => onAssignTask(task.id, member.id)}
                  >
                    {member.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="h-7 w-7 flex items-center justify-center text-slate-400">
              {task.assigned_to_name ? (
                <Avatar className="h-6 w-6 text-[10px]">
                  <AvatarFallback className="bg-slate-100 text-slate-700 font-semibold text-[10px] select-none">
                    {getInitials(task.assigned_to_name)}
                  </AvatarFallback>
                </Avatar>
              ) : (
                <User size={17} />
              )}
            </div>
          )}
        </div>
      </div>

      {task.description && (
        <p className="text-xs text-muted-foreground line-clamp-2 mt-0">{task.description}</p>
      )}

      <div className="flex items-center text-xs text-slate-500 mt-2">
        <div className="flex items-center gap-1.5 font-medium">
          <Calendar size={12} className="text-slate-400" />
          <span>{formatDateLikeImage(task.due_at || "")}</span>
        </div>
      </div>

      {task.lead_id && (task.contact_name || task.lead_title) && (
        <div className="flex flex-col gap-1 text-xs text-slate-500 mt-2 border-t border-slate-100 pt-2" onPointerDown={(event) => event.stopPropagation()}>
          <div className="flex justify-between items-center">
            <span>Related To</span>
            <Link href={`/leads/${task.lead_id}`} className="font-semibold text-primary hover:underline flex items-center gap-0.5">
              {task.contact_name || task.lead_title}
              <ExternalLink size={10} className="text-slate-400" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

function KanbanCardOverlay({ task }: { task: TaskData }) {
  return (
    <div
      className="bg-white border border-primary/30 p-4 rounded-xl cursor-grabbing w-[304px] rotate-[1.5deg]"
      style={{
        boxShadow: "0 20px 48px -4px rgba(0,0,0,0.20), 0 6px 16px -2px rgba(0,0,0,0.10)",
        willChange: "transform",
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 flex-1 min-w-0">
          <Checkbox checked={task.status === "completed"} className="mt-0.5 shrink-0" />
          <span className={`font-semibold text-slate-800 text-sm break-words leading-snug ${
            task.status === "completed" ? "line-through text-slate-400" : ""
          }`}>{task.title}</span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {task.assigned_to_name ? (
            <div className="h-7 w-7 flex items-center justify-center">
              <Avatar className="h-6 w-6 text-[10px]">
                <AvatarFallback className="bg-slate-100 text-slate-700 font-semibold text-[10px] select-none">
                  {getInitials(task.assigned_to_name)}
                </AvatarFallback>
              </Avatar>
            </div>
          ) : (
            <div className="h-7 w-7 flex items-center justify-center text-slate-400">
              <User size={15} />
            </div>
          )}
        </div>
      </div>

      {task.description && (
        <p className="text-xs text-muted-foreground line-clamp-2 mt-0">{task.description}</p>
      )}

      <div className="flex items-center text-xs text-slate-500 mt-2">
        <div className="flex items-center gap-1.5 font-medium">
          <Calendar size={12} className="text-slate-400" />
          <span>{formatDateLikeImage(task.due_at || "")}</span>
        </div>
      </div>

      {task.lead_id && (task.contact_name || task.lead_title) && (
        <div className="flex flex-col gap-1 text-xs text-slate-500 mt-2 border-t border-slate-100 pt-2">
          <div className="flex justify-between items-center">
            <span>Related To</span>
            <span className="font-semibold text-primary">{task.contact_name || task.lead_title}</span>
          </div>
        </div>
      )}
    </div>
  );
}

interface AddSectionCardProps {
  onAdd?: (name: string) => void;
  isInline?: boolean;
  onCancel?: () => void;
}

function AddSectionCard({ onAdd, isInline, onCancel }: AddSectionCardProps) {
  const [isEditing, setIsEditing] = useState(isInline || false);
  const [sectionName, setSectionName] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) inputRef.current.focus();
  }, [isEditing]);

  const handleSave = () => {
    if (sectionName.trim()) {
      onAdd?.(sectionName.trim());
      setSectionName("");
      setIsEditing(false);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Enter") {
      handleSave();
    } else if (event.key === "Escape") {
      if (isInline) {
        onCancel?.();
      } else {
        setIsEditing(false);
        setSectionName("");
      }
    }
  };

  const handleCancelClick = () => {
    if (isInline) {
      onCancel?.();
    } else {
      setIsEditing(false);
      setSectionName("");
    }
  };

  if (isEditing) {
    return (
      <div className="w-full md:w-[330px] shrink-0 bg-white border border-slate-200 rounded-2xl p-4 flex flex-col gap-3 shadow-xs">
        <input
          ref={inputRef}
          type="text"
          value={sectionName}
          onChange={(event) => setSectionName(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Name this section"
          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-black/5 focus:border-black placeholder:text-slate-400 text-slate-800"
        />
        <div className="flex items-center gap-2">
          <Button
            onClick={handleSave}
            disabled={!sectionName.trim()}
            className="bg-black hover:bg-zinc-800 text-white font-semibold text-xs h-8 px-3 rounded-lg border-none cursor-pointer"
          >
            Add section
          </Button>
          <Button
            variant="ghost"
            onClick={handleCancelClick}
            className="text-slate-500 hover:text-slate-800 font-semibold text-xs h-8 px-3 rounded-lg cursor-pointer"
          >
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => setIsEditing(true)}
      className="w-full md:w-[330px] shrink-0 h-[48px] border-2 border-dashed border-slate-200 hover:border-slate-400 hover:bg-slate-50/50 rounded-2xl flex items-center justify-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-800 transition-all cursor-pointer bg-transparent"
    >
      <Plus className="h-4 w-4" />
      Add section
    </button>
  );
}

interface BetweenColumnsDividerProps {
  onAddClick: () => void;
}

function BetweenColumnsDivider({ onAddClick }: BetweenColumnsDividerProps) {
  return (
    <div
      onClick={onAddClick}
      className="w-2 self-stretch shrink-0 flex items-center justify-center relative group cursor-pointer select-none"
    >
      <div className="absolute inset-y-0 w-[2px] bg-slate-200 group-hover:bg-slate-300 opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none" />
      <button
        type="button"
        className="absolute select-none z-10 opacity-0 group-hover:opacity-100 transition-all duration-150 bg-white hover:bg-slate-50 border border-slate-200 text-slate-500 hover:text-slate-800 shadow-sm rounded-full p-1.5 flex items-center justify-center gap-1.5 text-[10px] font-bold whitespace-nowrap cursor-pointer hover:scale-105 active:scale-95"
      >
        <Plus className="h-3 w-3" />
        <span className="hidden group-hover:inline pr-1">Add section</span>
      </button>
    </div>
  );
}
