// "use client";

// import React from "react";
// import {
//   DndContext,
//   useDroppable,
//   DragEndEvent,
//   DragStartEvent,
//   DragOverlay,
// } from "@dnd-kit/core";
// import {
//   SortableContext,
//   useSortable,
//   verticalListSortingStrategy,
// } from "@dnd-kit/sortable";
// import { CSS } from "@dnd-kit/utilities";
// import { Badge } from "@/components/ui/badge";
// import { Button } from "@/components/ui/button";
// import { Checkbox } from "@/components/ui/checkbox";
// import { Trash2, ExternalLink, Calendar, Check } from "lucide-react";
// import Link from "next/link";
// import type { Task, TaskStatus } from "@/types/task";

// interface TaskKanbanPresenterProps {
//   tasks: Task[];
//   filteredTasks: Task[];
//   draggedTaskId: string | null;
//   onDragStart: (event: DragStartEvent) => void;
//   onDragEnd: (event: DragEndEvent) => void;
//   onDeleteClick: (id: string) => void;
//   onToggleStatus: (id: string, currentStatus: Task["status"]) => void;
// }

// const COLUMNS: TaskStatus[] = ["Not Started", "In Progress", "Completed"];

// export function TaskKanbanPresenter({
//   tasks,
//   filteredTasks,
//   draggedTaskId,
//   onDragStart,
//   onDragEnd,
//   onDeleteClick,
//   onToggleStatus,
// }: TaskKanbanPresenterProps) {
//   return (
//     <DndContext onDragStart={onDragStart} onDragEnd={onDragEnd}>
//       <div className="flex flex-col md:flex-row overflow-x-auto gap-4 items-start w-full pb-4 scrollbar-visible min-h-[500px]">
//         {COLUMNS.map((status) => {
//           const columnTasks = filteredTasks.filter(
//             (task) => task.status === status
//           );
//           return (
//             <KanbanColumn
//               key={status}
//               status={status}
//               tasks={columnTasks}
//               onDeleteClick={onDeleteClick}
//               onToggleStatus={onToggleStatus}
//               activeId={draggedTaskId}
//             />
//           );
//         })}
//       </div>
//       <DragOverlay>
//         {draggedTaskId ? (
//           <KanbanCardOverlay
//             task={tasks.find((t) => t.id === draggedTaskId)!}
//           />
//         ) : null}
//       </DragOverlay>
//     </DndContext>
//   );
// }

// // Sub-components

// interface KanbanCardProps {
//   task: Task;
//   onDeleteClick: (id: string) => void;
//   onToggleStatus: (id: string, currentStatus: Task["status"]) => void;
//   isDragged: boolean;
// }

// function KanbanCard({ task, onDeleteClick, onToggleStatus, isDragged }: KanbanCardProps) {
//   const {
//     attributes,
//     listeners,
//     setNodeRef,
//     transform,
//     transition,
//     isDragging,
//   } = useSortable({ id: task.id });

//   const style = {
//     transform: CSS.Transform.toString(transform),
//     transition,
//   };

//   const formatDate = (dateString: string) => {
//     try {
//       const date = new Date(dateString);
//       const day = String(date.getDate()).padStart(2, "0");
//       const month = String(date.getMonth() + 1).padStart(2, "0");
//       const year = date.getFullYear();
//       return `${day}/${month}/${year}`;
//     } catch {
//       return dateString;
//     }
//   };

//   return (
//     <div
//       ref={setNodeRef}
//       style={style}
//       {...attributes}
//       {...listeners}
//       className={`bg-white border border-slate-200 p-4 rounded-xl shadow hover:shadow-md transition-all flex flex-col gap-3 group cursor-grab active:cursor-grabbing ${
//         isDragging || isDragged ? "opacity-40 border-dashed border-primary/30" : ""
//       }`}
//     >
//       <div className="flex items-start justify-between gap-2">
//         <div className="flex items-start gap-2 flex-1 min-w-0" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
//           <Checkbox
//             checked={task.status === "Completed"}
//             onCheckedChange={() => onToggleStatus(task.id, task.status)}
//             className="mt-0.5 shrink-0"
//             aria-label="Toggle completed status"
//           />
//           <span className={`font-bold text-slate-800 text-sm text-left break-words cursor-pointer ${task.status === "Completed" ? "line-through text-slate-400" : ""}`}>
//             {task.title}
//           </span>
//         </div>

//         {/* Action bar */}
//         <div
//           className="opacity-0 group-hover:opacity-100 flex gap-1 transition-all"
//           onPointerDown={(e) => e.stopPropagation()}
//           onClick={(e) => e.stopPropagation()}
//         >
//           <Button
//             variant="ghost"
//             size="icon-sm"
//             onClick={(e) => {
//               e.stopPropagation();
//               onDeleteClick(task.id);
//             }}
//             className="text-destructive hover:text-destructive cursor-pointer h-7 w-7 rounded-md"
//           >
//             <Trash2 size={13} />
//           </Button>
//         </div>
//       </div>

//       {/* Description */}
//       {task.description && (
//         <p className="text-xs text-muted-foreground line-clamp-2 mt-[-4px]">
//           {task.description}
//         </p>
//       )}

//       {/* Due Date & Type Row */}
//       <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
//         <div className="flex items-center gap-1.5 font-medium">
//           <Calendar size={12} className="text-slate-400" />
//           <span>{formatDate(task.dueDate)}</span>
//         </div>
//         <span className="font-semibold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded text-[10px]">
//           {task.taskType}
//         </span>
//       </div>

//       <div className="flex flex-col gap-1 text-xs text-slate-500 mt-1 border-t border-slate-50 pt-2">
//         {/* Assignee */}
//         <div className="flex justify-between items-center">
//           <span>Assignee:</span>
//           <span className="font-semibold text-slate-700">
//             {task.assignedToName || "Unassigned"}
//           </span>
//         </div>

//         {/* Related To */}
//         {task.relatedToId && task.relatedToName && (
//           <div className="flex justify-between items-center" onPointerDown={(e) => e.stopPropagation()}>
//             <span>Related To:</span>
//             <Link
//               href={
//                 task.relatedToType === "lead"
//                   ? `/leads/${task.relatedToId}`
//                   : `/contacts/${task.relatedToId}`
//               }
//               className="font-semibold text-primary hover:underline flex items-center gap-0.5"
//             >
//               {task.relatedToName}
//               <ExternalLink size={10} className="text-slate-400" />
//             </Link>
//           </div>
//         )}
//       </div>

//       {/* Priority Badge */}
//       <div className="flex items-center justify-between border-t border-slate-50 pt-2.5 mt-1">
//         {task.priority === "High" ? (
//           <Badge variant="red">High</Badge>
//         ) : task.priority === "Normal" ? (
//           <Badge variant="yellow">Normal</Badge>
//         ) : (
//           <Badge variant="blue">Low</Badge>
//         )}
//       </div>
//     </div>
//   );
// }

// interface KanbanColumnProps {
//   status: TaskStatus;
//   tasks: Task[];
//   onDeleteClick: (id: string) => void;
//   onToggleStatus: (id: string, currentStatus: Task["status"]) => void;
//   activeId: string | null;
// }

// function KanbanColumn({
//   status,
//   tasks,
//   onDeleteClick,
//   onToggleStatus,
//   activeId,
// }: KanbanColumnProps) {
//   const { setNodeRef, isOver } = useDroppable({
//     id: status,
//   });

//   return (
//     <div
//       ref={setNodeRef}
//       className={`w-full md:w-[330px] shrink-0 border rounded-2xl p-4 flex flex-col gap-3 min-h-[500px] transition-all duration-200 shadow-sm ${
//         isOver
//           ? "bg-slate-100/80 border-primary/50 ring-2 ring-primary/10 shadow-md"
//           : "bg-slate-50/70 border-slate-200/80"
//       }`}
//     >
//       {/* Column Title and Stats */}
//       <div className="flex items-center justify-between pb-2 border-b border-slate-200/50">
//         <div className="flex items-center gap-2">
//           <span className="text-xs font-bold text-slate-800">
//             {status}
//           </span>
//           <span className="text-[10px] font-semibold bg-slate-200/60 text-slate-600 px-2 py-0.5 rounded-full">
//             {tasks.length}
//           </span>
//         </div>
//       </div>

//       {/* Cards List */}
//       <div className="flex flex-col gap-2.5 overflow-y-auto max-h-[60vh] scrollbar-visible">
//         <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
//           {tasks.length > 0 ? (
//             tasks.map((task) => (
//               <KanbanCard
//                 key={task.id}
//                 task={task}
//                 onDeleteClick={onDeleteClick}
//                 onToggleStatus={onToggleStatus}
//                 isDragged={activeId === task.id}
//               />
//             ))
//           ) : (
//             <div className="text-center py-12 text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl">
//               No tasks here
//             </div>
//           )}
//         </SortableContext>
//       </div>
//     </div>
//   );
// }

// function KanbanCardOverlay({ task }: { task: Task }) {
//   const formatDate = (dateString: string) => {
//     try {
//       const date = new Date(dateString);
//       const day = String(date.getDate()).padStart(2, "0");
//       const month = String(date.getMonth() + 1).padStart(2, "0");
//       const year = date.getFullYear();
//       return `${day}/${month}/${year}`;
//     } catch {
//       return dateString;
//     }
//   };

//   return (
//     <div
//       className="bg-white border border-slate-200 p-4 rounded-xl shadow-md flex flex-col gap-3 cursor-grabbing w-[298px] opacity-90 border-primary"
//     >
//       <div className="flex items-start justify-between gap-2">
//         <span className="font-bold text-slate-800 text-sm text-left break-words">
//           {task.title}
//         </span>
//       </div>

//       {task.description && (
//         <p className="text-xs text-muted-foreground line-clamp-2 mt-[-4px]">
//           {task.description}
//         </p>
//       )}

//       <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
//         <div className="flex items-center gap-1.5 font-medium">
//           <Calendar size={12} className="text-slate-400" />
//           <span>{formatDate(task.dueDate)}</span>
//         </div>
//         <span className="font-semibold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded text-[10px]">
//           {task.taskType}
//         </span>
//       </div>

//       <div className="flex flex-col gap-1 text-xs text-slate-500 mt-1 border-t border-slate-50 pt-2">
//         <div className="flex justify-between items-center">
//           <span>Assignee:</span>
//           <span className="font-semibold text-slate-700">
//             {task.assignedToName || "Unassigned"}
//           </span>
//         </div>
//         {task.relatedToId && task.relatedToName && (
//           <div className="flex justify-between items-center">
//             <span>Related To:</span>
//             <span className="font-semibold text-primary">
//               {task.relatedToName}
//             </span>
//           </div>
//         )}
//       </div>

//       <div className="flex items-center justify-between border-t border-slate-50 pt-2.5 mt-1">
//         {task.priority === "High" ? (
//           <Badge variant="red">High</Badge>
//         ) : task.priority === "Normal" ? (
//           <Badge variant="yellow">Normal</Badge>
//         ) : (
//           <Badge variant="blue">Low</Badge>
//         )}
//       </div>
//     </div>
//   );
// }








"use client";

/**
 * TaskKanbanPresenter — Todoist-level drag UX
 *
 * Key changes vs previous version:
 *  1. onDragOver fires on EVERY movement — cards in the target column
 *     shuffle in real-time, not just on drop.
 *  2. Internal `items` state mirrors the parent's filteredTasks so we can
 *     do optimistic reordering without waiting for the parent to re-render.
 *  3. Collision detection: pointerWithin first (catches column drop zones),
 *     then closestCenter (precise card-to-card targeting inside a column).
 *  4. The dragged card's slot is kept as an invisible placeholder — no
 *     layout jump, just like Todoist.
 *  5. On dragEnd we call the parent's onDragEnd with the final sorted event
 *     so the real data layer stays in sync.
 */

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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Trash2, ExternalLink, Calendar, MoreHorizontal, User, Network, Plus } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import type { Task, TaskStatus } from "@/types/task";

// ─── Types ────────────────────────────────────────────────────────────────────

interface TaskKanbanPresenterProps {
  tasks: Task[];
  filteredTasks: Task[];
  draggedTaskId: string | null;
  onDragStart: (event: DragStartEvent) => void;
  onDragEnd: (event: DragEndEvent) => void;
  /** Called once on drop when a card moves to a different column */
  onTaskMove: (taskId: string, newStatus: TaskStatus) => void;
  onDeleteClick: (id: string) => void;
  onToggleStatus: (id: string, currentStatus: Task["status"]) => void;
  teamMembers?: { id: string; name: string }[];
  onAssignTask?: (taskId: string, assignedToId: string | undefined, assignedToName: string | undefined) => void;
  onReorderTasks?: (newTasks: Task[]) => void;
  sections?: string[];
  onAddSection?: (name: string, index?: number) => void;
}

const COLUMNS: TaskStatus[] = ["Not Started", "In Progress", "Completed"];

const COLUMN_META: Record<TaskStatus, { bg: string; emptyBorder: string }> = {
  "Not Started": {
    bg: "bg-slate-50/70",
    emptyBorder: "border-slate-300",
  },
  "In Progress": {
    bg: "bg-blue-50/50",
    emptyBorder: "border-blue-300",
  },
  Completed: {
    bg: "bg-emerald-50/40",
    emptyBorder: "border-emerald-300",
  },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Returns which column a task id lives in, given current items list */
function findColumnOfTask(items: Task[], id: UniqueIdentifier): TaskStatus | null {
  const task = items.find((t) => t.id === id);
  return task ? task.status : null;
}

/** Returns whether id is a column id (not a task id) */
function isColumnId(id: UniqueIdentifier): id is TaskStatus {
  return COLUMNS.includes(id as TaskStatus);
}

function formatDate(dateString: string): string {
  try {
    const d = new Date(dateString);
    return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
  } catch {
    return dateString;
  }
}

function formatDateLikeImage(dateString: string): string {
  if (!dateString) return "";
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    const day = d.getDate();
    const month = d.toLocaleString("en-US", { month: "short" });
    return `${day} ${month}`;
  } catch {
    return dateString;
  }
}

function getInitials(name?: string): string {
  if (!name) return "";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return parts[0] ? parts[0][0].toUpperCase() : "";
}

// ─── Main Presenter ───────────────────────────────────────────────────────────

export function TaskKanbanPresenter({
  tasks,
  filteredTasks,
  draggedTaskId,
  onDragStart,
  onDragEnd,
  onTaskMove,
  onDeleteClick,
  onToggleStatus,
  teamMembers,
  onAssignTask,
  onReorderTasks,
  sections,
  onAddSection,
}: TaskKanbanPresenterProps) {
  const activeSections = sections || COLUMNS;
  const [activeInsertIndex, setActiveInsertIndex] = useState<number | null>(null);

  /**
   * LOCAL optimistic copy of filteredTasks.
   * We update this on every dragOver so the UI reflects the live position
   * of the card being dragged. On dragEnd we call the parent's handler.
   */
  const [items, setItems] = useState<Task[]>(filteredTasks);

  // Keep in sync when parent filters change (but not during an active drag)
  const isDraggingRef = useRef(false);

  // Tracks the last cross-column move so dragEnd can persist it once
  const pendingMoveRef = useRef<{ taskId: string; newStatus: TaskStatus } | null>(null);

  useEffect(() => {
    if (!isDraggingRef.current) setItems(filteredTasks);
  }, [filteredTasks]);

  // ── Collision detection ────────────────────────────────────────────────────
  // 1. Try pointer-within first — catches column droppables reliably
  // 2. Fall back to closestCenter for card-to-card precision inside a column
  const collisionDetection = useCallback(
    (args: Parameters<typeof pointerWithin>[0]) => {
      const pointerHits = pointerWithin(args);
      if (pointerHits.length > 0) return pointerHits;
      return closestCenter(args);
    },
    []
  );

  // ── dragStart ──────────────────────────────────────────────────────────────
  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      isDraggingRef.current = true;
      onDragStart(event);
    },
    [onDragStart]
  );

  // ── dragOver — THIS is what makes it feel like Todoist ────────────────────
  const handleDragOver = useCallback((event: DragOverEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const activeId = active.id;
    const overId = over.id;

    const activeColumn = findColumnOfTask(items, activeId);
    if (!activeColumn) return;

    // What are we hovering over — a column header or another card?
    const overIsColumn = activeSections.includes(overId as string);
    const overColumn = overIsColumn
      ? (overId as TaskStatus)
      : findColumnOfTask(items, overId);

    if (!overColumn) return;

    setItems((prev) => {
      const activeIndex = prev.findIndex((t) => t.id === activeId);
      if (activeIndex === -1) return prev;

      // ── Case 1: moved to a different column ──────────────────────────────
      if (activeColumn !== overColumn) {
        const updated = [...prev];
        // Change the task's status to the new column
        updated[activeIndex] = { ...updated[activeIndex], status: overColumn };

        // Record for dragEnd to persist — only the latest column matters
        pendingMoveRef.current = { taskId: String(activeId), newStatus: overColumn };

        if (overIsColumn) {
          // Dropped onto the column header / empty zone — put at end
          return [
            ...updated.filter((_, i) => i !== activeIndex),
            updated[activeIndex],
          ];
        } else {
          // Dropped over a specific card — insert before that card
          const overIndex = updated.findIndex((t) => t.id === String(overId));
          if (overIndex === -1) return updated;

          const result = updated.filter((_, i) => i !== activeIndex);
          result.splice(overIndex, 0, updated[activeIndex]);
          return result;
        }
      }

      // ── Case 2: reordering within the same column ────────────────────────
      if (!overIsColumn) {
        const overIndex = prev.findIndex((t) => t.id === String(overId));
        if (overIndex === -1) return prev;
        return arrayMove(prev, activeIndex, overIndex);
      }

      return prev;
    });
  }, [items, activeSections]);

  // ── dragEnd ────────────────────────────────────────────────────────────────
  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      isDraggingRef.current = false;

      // Persist the cross-column move to the parent's data layer
      if (pendingMoveRef.current) {
        onTaskMove(pendingMoveRef.current.taskId, pendingMoveRef.current.newStatus);
        pendingMoveRef.current = null;
      }

      if (onReorderTasks) {
        onReorderTasks(items);
      }

      onDragEnd(event);
    },
    [onDragEnd, onTaskMove, onReorderTasks, items]
  );

  // ── dragCancel ─────────────────────────────────────────────────────────────
  const handleDragCancel = useCallback(() => {
    isDraggingRef.current = false;
    pendingMoveRef.current = null;
    // Revert optimistic state
    setItems(filteredTasks);
  }, [filteredTasks]);

  return (
    <DndContext
      collisionDetection={collisionDetection}
      measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className="flex flex-col md:flex-row overflow-x-auto gap-0 items-start w-full pb-4 min-h-[500px]">
        {activeSections.map((status, index) => {
          const columnTasks = items.filter((t) => t.status === status);
          return (
            <React.Fragment key={status}>
              {activeInsertIndex === index && (
                <>
                  <AddSectionCard
                    isInline
                    onAdd={(name) => {
                      onAddSection?.(name, index);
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
                onToggleStatus={onToggleStatus}
                teamMembers={teamMembers}
                onAssignTask={onAssignTask}
              />

              {index < activeSections.length - 1 && (
                <BetweenColumnsDivider
                  onAddClick={() => setActiveInsertIndex(index + 1)}
                />
              )}
            </React.Fragment>
          );
        })}

        <div className="w-2 shrink-0" />

        {activeInsertIndex === activeSections.length ? (
          <AddSectionCard
            isInline
            onAdd={(name) => {
              onAddSection?.(name, activeSections.length);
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
      </div>

      <DragOverlay
        adjustScale={false}
        dropAnimation={{
          duration: 180,
          easing: "cubic-bezier(0.18, 0.67, 0.6, 1.22)",
        }}
      >
        {draggedTaskId ? (
          <KanbanCardOverlay task={tasks.find((t) => t.id === draggedTaskId)!} />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

// ─── KanbanColumn ─────────────────────────────────────────────────────────────

interface KanbanColumnProps {
  status: TaskStatus;
  tasks: Task[];
  onDeleteClick: (id: string) => void;
  onToggleStatus: (id: string, currentStatus: Task["status"]) => void;
  teamMembers?: { id: string; name: string }[];
  onAssignTask?: (taskId: string, assignedToId: string | undefined, assignedToName: string | undefined) => void;
}

function KanbanColumn({
  status,
  tasks,
  onDeleteClick,
  onToggleStatus,
  teamMembers,
  onAssignTask,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const meta = COLUMN_META[status] || {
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
      {/* Header */}
      <div className="flex items-center justify-between pb-0.5 select-none px-1">
        <div className="flex items-baseline gap-1.5">
          <span className="text-sm font-bold text-slate-900">{status}</span>
          <span className="text-xs font-medium text-slate-400 tabular-nums">
            {tasks.length}
          </span>
        </div>
        <button className="text-slate-400 hover:text-slate-600 cursor-pointer p-1 rounded hover:bg-slate-100/70 transition-colors">
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </div>

      {/* Cards */}
      <div className="flex flex-col gap-2 overflow-y-auto max-h-[60vh] pt-1 pb-1 px-0.5">
        <SortableContext
          items={tasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.length > 0 ? (
            tasks.map((task) => (
              <KanbanCard
                key={task.id}
                task={task}
                onDeleteClick={onDeleteClick}
                onToggleStatus={onToggleStatus}
                teamMembers={teamMembers}
                onAssignTask={onAssignTask}
              />
            ))
          ) : (
            <div
              className={`
                flex items-center justify-center
                text-xs rounded-xl border-2 border-dashed
                transition-all duration-150 min-h-[80px]
                ${isOver
                  ? `${meta.emptyBorder} text-slate-500 bg-white/60`
                  : "border-slate-200 text-slate-400"
                }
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

// ─── KanbanCard ───────────────────────────────────────────────────────────────

interface KanbanCardProps {
  task: Task;
  onDeleteClick: (id: string) => void;
  onToggleStatus: (id: string, currentStatus: Task["status"]) => void;
  teamMembers?: { id: string; name: string }[];
  onAssignTask?: (taskId: string, assignedToId: string | undefined, assignedToName: string | undefined) => void;
}

function KanbanCard({
  task,
  onDeleteClick,
  onToggleStatus,
  teamMembers,
  onAssignTask,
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
    // Todoist-style ghost: a faded copy of the card silhouette with a
    // soft inset shadow so it looks like an indentation / shadow on the board
    return (
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        className="rounded-xl bg-slate-100/80 border border-slate-200/60"
        aria-hidden="true"
      >
        {/* Mimic the card's real content but greyed-out so it reads as a shadow */}
        <div className="p-4 flex flex-col gap-3 opacity-40 pointer-events-none select-none">
          {/* Title row */}
          <div className="flex items-start gap-2">
            <div className="w-4 h-4 rounded border border-slate-300 shrink-0 mt-0.5 bg-slate-200" />
            <div className="flex flex-col gap-1.5 flex-1">
              <div className="h-3 bg-slate-300 rounded w-3/4" />
            </div>
          </div>
          {/* Date row */}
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
      {...attributes}
      {...listeners}
      className={`
        relative bg-white border border-slate-200/80 p-4 rounded-xl shadow-sm group
        cursor-grab active:cursor-grabbing
        hover:shadow-md hover:-translate-y-px hover:border-slate-300
        transition-[transform,box-shadow,border-color] duration-150 ease-out
      `}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div
          className="flex items-start gap-2 flex-1 min-w-0"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <Checkbox
            checked={task.isCompleted}
            onCheckedChange={() => onToggleStatus(task.id, task.status)}
            className="mt-0.5 shrink-0"
          />
          <span
            className={`font-semibold text-slate-800 text-sm text-left break-words cursor-pointer leading-snug ${
              task.isCompleted ? "line-through text-slate-400" : ""
            }`}
          >
            {task.title}
          </span>
        </div>
        <div
          className="flex items-center gap-1.5 shrink-0"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="opacity-0 group-hover:opacity-100 flex gap-1 transition-opacity duration-100">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={(e) => { e.stopPropagation(); onDeleteClick(task.id); }}
              className="text-destructive hover:text-destructive h-7 w-7 rounded-md"
            >
              <Trash2 size={13} />
            </Button>
          </div>

          {/* Assigned avatar / Unassigned default Todoist style with DropdownMenu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="h-7 w-7 rounded-md flex items-center justify-center hover:bg-slate-100 transition-all cursor-pointer focus:outline-hidden active:scale-95 shrink-0 text-slate-400 hover:text-slate-600">
                {task.assignedToName ? (
                  <Avatar className="h-6 w-6 text-[10px]">
                    <AvatarFallback className="bg-slate-100 text-slate-700 font-semibold text-[10px] select-none">
                      {getInitials(task.assignedToName)}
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
                onClick={() => onAssignTask?.(task.id, undefined, undefined)}
              >
                Unassigned
              </DropdownMenuItem>
              <DropdownMenuItem
                className="cursor-pointer font-medium text-slate-900 hover:bg-slate-50"
                onClick={() => onAssignTask?.(task.id, "myself", "Myself")}
              >
                Myself
              </DropdownMenuItem>
              {teamMembers && teamMembers.length > 0 && <DropdownMenuSeparator className="bg-slate-100 my-1 h-px" />}
              {teamMembers?.map((member) => (
                <DropdownMenuItem
                  key={member.id}
                  className="cursor-pointer text-slate-700 hover:bg-slate-50"
                  onClick={() => onAssignTask?.(task.id, member.id, member.name)}
                >
                  {member.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {task.description && (
        <p className="text-xs text-muted-foreground line-clamp-2 mt-0">{task.description}</p>
      )}

      <div className="flex items-center text-xs text-slate-500 mt-2">
        <div className="flex items-center gap-1.5 font-medium">
          <Calendar size={12} className="text-slate-400" />
          <span>{formatDateLikeImage(task.dueDate)}</span>
        </div>
      </div>

      {task.relatedToId && task.relatedToName && (
        <div className="flex flex-col gap-1 text-xs text-slate-500 mt-2 border-t border-slate-100 pt-2" onPointerDown={(e) => e.stopPropagation()}>
          <div className="flex justify-between items-center">
            <span>Related To</span>
            <Link
              href={task.relatedToType === "lead" ? `/leads/${task.relatedToId}` : `/contacts/${task.relatedToId}`}
              className="font-semibold text-primary hover:underline flex items-center gap-0.5"
            >
              {task.relatedToName}
              <ExternalLink size={10} className="text-slate-400" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── DragOverlay card ─────────────────────────────────────────────────────────

function KanbanCardOverlay({ task }: { task: Task }) {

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
          <Checkbox checked={task.isCompleted} className="mt-0.5 shrink-0" />
          <span className={`font-semibold text-slate-800 text-sm break-words leading-snug ${
            task.isCompleted ? "line-through text-slate-400" : ""
          }`}>{task.title}</span>
        </div>
        
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Assigned avatar / Unassigned default Todoist style */}
          {task.assignedToName ? (
            <div className="h-7 w-7 flex items-center justify-center">
              <Avatar className="h-6 w-6 text-[10px]">
                <AvatarFallback className="bg-slate-100 text-slate-700 font-semibold text-[10px] select-none">
                  {getInitials(task.assignedToName)}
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
          <span>{formatDateLikeImage(task.dueDate)}</span>
        </div>
      </div>

      {task.relatedToId && task.relatedToName && (
        <div className="flex flex-col gap-1 text-xs text-slate-500 mt-2 border-t border-slate-100 pt-2">
          <div className="flex justify-between items-center">
            <span>Related To</span>
            <span className="font-semibold text-primary">{task.relatedToName}</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── AddSectionCard ───────────────────────────────────────────────────────────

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
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  const handleSave = () => {
    if (sectionName.trim()) {
      onAdd?.(sectionName.trim());
      setSectionName("");
      setIsEditing(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSave();
    } else if (e.key === "Escape") {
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
          onChange={(e) => setSectionName(e.target.value)}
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

// ─── BetweenColumnsDivider ───────────────────────────────────────────────────

interface BetweenColumnsDividerProps {
  onAddClick: () => void;
}

function BetweenColumnsDivider({ onAddClick }: BetweenColumnsDividerProps) {
  return (
    <div
      onClick={onAddClick}
      className="w-2 self-stretch shrink-0 flex items-center justify-center relative group cursor-pointer select-none"
    >
      {/* Vertical divider line: visible on hover */}
      <div className="absolute inset-y-0 w-[2px] bg-slate-200 group-hover:bg-slate-300 opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none" />

      {/* Add section pill button: visible on hover */}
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