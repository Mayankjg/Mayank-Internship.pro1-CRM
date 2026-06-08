"use client";

import React, { useState, useMemo } from "react";
import { toast } from "sonner";
import { Filter, LayoutGrid, List, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TaskFiltersPresenter, type TaskFilterValues } from "../presenters/task-filters.presenter";
import { TaskFormDialogPresenter, type RelatedOption } from "../presenters/task-form-dialog.presenter";
import { TaskTablePresenter } from "../presenters/task-table.presenter";
import { TaskKanbanPresenter } from "../presenters/task-kanban.presenter";
import { TaskDeleteDialogPresenter } from "../presenters/task-delete-dialog.presenter";
import { useMembers } from "@/hooks/use-member";
import { useLeads } from "@/hooks/use-lead";
import { useOrgStore } from "@/stores/org-store";
import {
  useTasks,
  useUpdateTask,
  useMarkTaskDone,
  useDeleteTask,
  type ListTasksParams,
} from "@/hooks/use-task";
import type { TaskData } from "@/types/task";
import type { TaskStatus } from "@/types/task";
import type { DragStartEvent, DragEndEvent } from "@dnd-kit/core";

// ─── Local Kanban section state ───────────────────────────────────────────────
// Reorder and sections are UI-only — no API equivalent exists yet

const DEFAULT_SECTIONS = ["pending", "completed"];

export function TaskListContainer() {
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId     = activeOrg?.id || "";

  // ── Filter state ────────────────────────────────────────────────────────────
  const [filters, setFilters] = useState<TaskFilterValues>({
    search:      "",
    status:      "all",
    priority:    "all",
    assignedTo:  "all",
    createdBy:   "all",
    dueDateFrom: "",
    dueDateTo:   "",
  });
  const [activeTab, setActiveTab]   = useState<"All Tasks" | "My Tasks" | "Overdue" | "Today">("All Tasks");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const [sortOrder, setSortOrder]   = useState<"asc" | "desc">("asc");
  const [viewMode, setViewMode]     = useState<"Table" | "Kanban">("Table");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [taskIdToDelete, setTaskIdToDelete] = useState<string | null>(null);
  const [draggedTaskId, setDraggedTaskId]   = useState<string | null>(null);

  // ── Local Kanban sections (UI only) ─────────────────────────────────────────
  const [sections, setSections] = useState<string[]>(DEFAULT_SECTIONS);
  const addSection = (name: string) => setSections((prev) => [...prev, name]);

  // ── Build server-side params from filters ────────────────────────────────────
  const apiParams = useMemo<ListTasksParams>(() => {
    const params: ListTasksParams = {
      page:  currentPage,
      limit: itemsPerPage,
    };

    if (filters.status !== "all")     params.status      = filters.status;
    if (filters.priority !== "all")   params.priority    = filters.priority;
    if (filters.assignedTo !== "all") params.assigned_to = filters.assignedTo;

    return params;
  }, [currentPage, itemsPerPage, filters.status, filters.priority, filters.assignedTo]);

  // ── API hooks ────────────────────────────────────────────────────────────────
  const tasksQuery   = useTasks(orgId, apiParams);
  const updateTask   = useUpdateTask(orgId);
  const markDone     = useMarkTaskDone(orgId);
  const deleteTask   = useDeleteTask(orgId);

  const membersQuery = useMembers(orgId);
  const teamMembers  = useMemo(() =>
    (membersQuery.data?.members || []).map((m) => ({
      id:   m.user.id,
      name: m.user.name,
    })),
    [membersQuery.data?.members]
  );

  const leadsQuery = useLeads(orgId, { limit: 100 });
  const relatedOptions = useMemo<RelatedOption[]>(() =>
    (leadsQuery.data?.leads || []).map((l) => ({
      id:   l.id,
      name: l.contact_name || l.title || "Unnamed Lead",
      type: "lead" as const,
    })),
    [leadsQuery.data?.leads]
  );

  const allTasks   = tasksQuery.data?.tasks || [];
  const isLoading  = tasksQuery.isLoading;

  // ── Client-side filters not covered by API params ────────────────────────────
  // (search, createdBy, date range, tab) — applied after server fetch
  const filteredTasks = useMemo(() => {
    let list = [...allTasks];

    // Search
    if (filters.search.trim()) {
      const q = filters.search.toLowerCase();
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          (t.description && t.description.toLowerCase().includes(q))
      );
    }

    // Created by
    if (filters.createdBy !== "all") {
      list = list.filter((t) => t.created_by === filters.createdBy);
    }

    // Due date range
    if (filters.dueDateFrom) {
      const from = new Date(filters.dueDateFrom);
      from.setHours(0, 0, 0, 0);
      list = list.filter((t) => t.due_at && new Date(t.due_at) >= from);
    }
    if (filters.dueDateTo) {
      const to = new Date(filters.dueDateTo);
      to.setHours(23, 59, 59, 999);
      list = list.filter((t) => t.due_at && new Date(t.due_at) <= to);
    }

    // Tab filter
    const now          = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfToday   = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    if (activeTab === "My Tasks") {
      // TODO: replace "myself" with current user id from auth store
      list = list.filter((t) => t.assigned_to === "myself");
    } else if (activeTab === "Overdue") {
      list = list.filter(
        (t) => t.status !== "completed" && t.due_at && new Date(t.due_at) < startOfToday
      );
    } else if (activeTab === "Today") {
      list = list.filter((t) => {
        if (!t.due_at) return false;
        const d = new Date(t.due_at);
        return d >= startOfToday && d <= endOfToday;
      });
    }

    // Sort by due_at
    if (viewMode === "Table") {
      list.sort((a, b) => {
        const dateA = a.due_at ? new Date(a.due_at).getTime() : 0;
        const dateB = b.due_at ? new Date(b.due_at).getTime() : 0;
        return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
      });
    }

    return list;
  }, [allTasks, filters, activeTab, sortOrder, viewMode]);

  // ── Pagination (client-side after server fetch) ───────────────────────────────
  const paginatedTasks = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredTasks.slice(start, start + itemsPerPage);
  }, [filteredTasks, currentPage, itemsPerPage]);

  const totalPages = Math.max(1, Math.ceil(filteredTasks.length / itemsPerPage));

  // ── Handlers ─────────────────────────────────────────────────────────────────

  const handleFilterChange = (newFilters: Partial<TaskFilterValues>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    setCurrentPage(1);
  };

  const handleToggleSort = () => {
    setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
  };

  // Toggle task status — marks done if pending, no reopen yet from this view
  const handleToggleStatus = async (id: string, currentStatus: TaskData["status"]) => {
    const task = allTasks.find((t) => t.id === id);
    if (!task) return;

    if (task.status !== "completed") {
      try {
        await markDone.mutateAsync({ taskId: id, leadId: task.lead_id });
      } catch (error) {
        console.error("Failed to mark task as done:", error);
      }
    }
  };

  const handleAssignTask = async (
    taskId:          string,
    assignedToId:    string | undefined,
    assignedToName:  string | undefined
  ) => {
    const task = allTasks.find((t) => t.id === taskId);
    if (!task) return;

    try {
      await updateTask.mutateAsync({
        taskId,
        leadId:  task.lead_id,
        payload: { assigned_to: assignedToId || undefined },
      });
      toast.success(assignedToName ? `Task assigned to ${assignedToName}` : "Task unassigned");
    } catch (error) {
      console.error("Failed to assign task:", error);
    }
  };

  const handleTaskMove = async (taskId: string, newStatus: TaskStatus) => {
    const task = allTasks.find((t) => t.id === taskId);
    if (!task) return;

    if (newStatus === "completed" && task.status !== "completed") {
      try {
        await markDone.mutateAsync({ taskId, leadId: task.lead_id });
        toast.success(`Task status updated to "${newStatus}"`);
      } catch (error) {
        console.error("Failed to move task:", error);
      }
    }
    // TODO: handle reopen when REOPEN endpoint is confirmed from backend
  };

  // Reorder is UI-only — no API equivalent
  const handleReorderTasks = (newTasks: TaskData[]) => {
    // Local reorder only — not persisted to API
    console.log("Reorder tasks (local only):", newTasks.map((t) => t.id));
  };

  const handleDeleteTaskClick = (id: string) => {
    setTaskIdToDelete(id);
    setIsDeleteOpen(true);
  };

  const handleConfirmDeleteTask = async () => {
    if (!taskIdToDelete) return;

    const task = allTasks.find((t) => t.id === taskIdToDelete);
    if (!task) return;

    try {
      await deleteTask.mutateAsync({ taskId: taskIdToDelete, leadId: task.lead_id });
    } catch (error) {
      console.error("Failed to delete task:", error);
    }

    setIsDeleteOpen(false);
    setTaskIdToDelete(null);
  };

  const handleFormSubmit = () => {
    // TODO: wire up when standalone create task endpoint is confirmed from backend
    // Currently tasks are created via POST /leads/:leadId/tasks (useCreateLeadTask)
    setIsFormOpen(false);
    toast.info("Standalone task creation coming soon.");
  };

  const handleDragStart = (event: DragStartEvent) => {
    setDraggedTaskId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setDraggedTaskId(null);
  };

  // ── Render ────────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Title Row */}
      <div className="w-full flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Tasks</h1>
          <p className="text-gray-500 mt-1">Tasks by status - Sort by column</p>
        </div>
        <Button
          onClick={() => setIsFormOpen(true)}
          className="bg-black hover:bg-zinc-800 text-white font-semibold text-sm h-9 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-sm border-none shrink-0"
        >
          <Plus className="h-4 w-4" />
          Create Task
        </Button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#e2e6f0] p-3 rounded-2xl shadow-sm">
        {/* Tabs */}
        <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl">
          {(["All Tasks", "My Tasks", "Overdue", "Today"] as const).map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => { setActiveTab(tab); setCurrentPage(1); }}
                className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                  isActive
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setIsFilterOpen((prev) => !prev)}
            className={`h-9 px-4 rounded-lg border text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer ${
              isFilterOpen
                ? "border-primary bg-primary/5 text-primary"
                : "border-[#e2e6f0] bg-white text-slate-500 hover:bg-slate-50"
            }`}
          >
            <Filter className="h-4 w-4" />
            Filter
          </button>

          <div className="h-6 w-[1px] bg-slate-200" />

          <div className="border border-[#e2e6f0] rounded-lg p-0.5 flex items-center bg-slate-50/50 h-9">
            <button
              onClick={() => setViewMode("Kanban")}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer h-full border ${
                viewMode === "Kanban"
                  ? "bg-white text-slate-900 shadow-sm border-slate-200/40"
                  : "text-slate-600 hover:text-slate-900 border-transparent"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Kanban
            </button>
            <button
              onClick={() => setViewMode("Table")}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer h-full border ${
                viewMode === "Table"
                  ? "bg-white text-slate-900 shadow-sm border-slate-200/40"
                  : "text-slate-600 hover:text-slate-900 border-transparent"
              }`}
            >
              <List className="h-3.5 w-3.5" /> Table
            </button>
          </div>
        </div>
      </div>

      {/* Main workspace */}
      <div className="flex flex-col md:flex-row gap-5 items-start">
        {isFilterOpen && (
          <TaskFiltersPresenter
            filters={filters}
            onFilterChange={handleFilterChange}
            teamMembers={teamMembers}
            onClose={() => setIsFilterOpen(false)}
          />
        )}

        <div className="flex-1 w-full min-w-0">
          {viewMode === "Table" ? (
            <TaskTablePresenter
              tasks={paginatedTasks}
              isLoading={isLoading}
              onDeleteClick={handleDeleteTaskClick}
              onToggleStatus={handleToggleStatus}
              sortOrder={sortOrder}
              onToggleSort={handleToggleSort}
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredTasks.length}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={setItemsPerPage}
            />
          ) : (
            <TaskKanbanPresenter
              tasks={allTasks}
              filteredTasks={filteredTasks}
              draggedTaskId={draggedTaskId}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onTaskMove={handleTaskMove}
              onDeleteClick={handleDeleteTaskClick}
              onToggleStatus={handleToggleStatus}
              teamMembers={teamMembers}
              onAssignTask={handleAssignTask}
              onReorderTasks={handleReorderTasks}
              sections={sections}
              onAddSection={addSection}
            />
          )}
        </div>
      </div>

      <TaskFormDialogPresenter
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={handleFormSubmit}
        relatedOptions={relatedOptions}
        teamMembers={teamMembers}
      />

      <TaskDeleteDialogPresenter
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onConfirm={handleConfirmDeleteTask}
      />
    </div>
  );
}