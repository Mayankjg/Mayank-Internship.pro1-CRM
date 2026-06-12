"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { LayoutGrid, List, Plus } from "lucide-react";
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
  useCreateTask,
  useUpdateTask,
  useMarkTaskDone,
  useReopenTask,
  useDeleteTask,
  type ListTasksParams,
  type CreateTaskPayload,
} from "@/hooks/use-task";
import type { TaskData, TaskStatus } from "@/types/task";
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
  const [activeTab, setActiveTab]         = useState<"All Tasks" | "My Tasks" | "Overdue" | "Today">("All Tasks");
  const [currentPage, setCurrentPage]     = useState(1);
  const [itemsPerPage, setItemsPerPage]   = useState(20);
  const [sortOrder, setSortOrder]         = useState<"asc" | "desc">("asc");
  const [viewMode, setViewMode]           = useState<"Table" | "Kanban">("Table");
  const [isFormOpen, setIsFormOpen]       = useState(false);
  const [isDeleteOpen, setIsDeleteOpen]   = useState(false);
  const [taskIdToDelete, setTaskIdToDelete] = useState<string | null>(null);
  const [draggedTaskId, setDraggedTaskId]   = useState<string | null>(null);
  const [taskToEdit, setTaskToEdit]       = useState<TaskData | null>(null);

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
  const tasksQuery = useTasks(orgId, apiParams);
  const createTask = useCreateTask(orgId);
  const updateTask = useUpdateTask(orgId);
  const markDone   = useMarkTaskDone(orgId);
  const reopenTask = useReopenTask(orgId);
  const deleteTask = useDeleteTask(orgId);

  const membersQuery = useMembers(orgId);
  const teamMembers  = useMemo(() =>
    (membersQuery.data?.members || []).map((m) => ({
      id:   m.user.id,
      name: m.user.name,
      role: m.role.name,
    })),
    [membersQuery.data?.members]
  );

  // Only fetch leads when form is open to avoid unnecessary API calls
  const leadsQuery     = useLeads(orgId, { limit: 25 }, { enabled: isFormOpen });
  const relatedOptions = useMemo<RelatedOption[]>(() =>
    (leadsQuery.data?.leads || []).map((l) => ({
      id:   l.id,
      name: l.contact_name || l.title || "Unnamed Lead",
      type: "lead" as const,
    })),
    [leadsQuery.data?.leads]
  );

  const allTasks  = tasksQuery.data?.tasks || [];
  const isLoading = tasksQuery.isLoading;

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

  const handleClearFilters = () => {
    setFilters({
      search: "",
      status: "all",
      priority: "all",
      assignedTo: "all",
      createdBy: "all",
      dueDateFrom: "",
      dueDateTo: "",
    });
    setCurrentPage(1);
  };

  const handleToggleSort = () => {
    setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
  };

  const handleToggleStatus = async (id: string) => {
    const task = allTasks.find((t) => t.id === id);
    if (!task) return;

    if (!task.lead_id) {
      toast.error("Task has no associated lead");
      return;
    }

    try {
      if (task.status === "completed") {
        // Reopen the task
        await reopenTask.mutateAsync({ taskId: id, leadId: task.lead_id });
      } else {
        // Mark as done
        await markDone.mutateAsync({ taskId: id, leadId: task.lead_id });
      }
    } catch (error) {
      console.error("Failed to toggle task status:", error);
      // Toast error is handled by the mutation
    }
  };

  const handleAssignTask = async (
    taskId:         string,
    assignedToId:   string | undefined
  ) => {
    const task = allTasks.find((t) => t.id === taskId);
    if (!task) return;

    if (!task.lead_id) {
      toast.error("Task has no associated lead");
      return;
    }

    try {
      await updateTask.mutateAsync({
        taskId,
        leadId:  task.lead_id,
        payload: { assigned_to: assignedToId || undefined },
      });
    } catch (error) {
      console.error("Failed to assign task:", error);
      // Toast error is handled by the mutation
    }
  };

  const handleTaskMove = async (taskId: string, newStatus: TaskStatus) => {
    const task = allTasks.find((t) => t.id === taskId);
    if (!task) return;

    if (!task.lead_id) {
      toast.error("Task has no associated lead");
      return;
    }

    try {
      if (newStatus === "completed" && task.status !== "completed") {
        await markDone.mutateAsync({ taskId, leadId: task.lead_id });
      } else if (newStatus === "pending" && task.status === "completed") {
        await reopenTask.mutateAsync({ taskId, leadId: task.lead_id });
      }
    } catch (error) {
      console.error("Failed to move task:", error);
      // Toast error is handled by the mutation
    }
  };

  // Reorder is UI-only — not persisted to API
  const handleReorderTasks = (_newTasks: TaskData[]) => {};

  const handleDeleteTaskClick = (id: string) => {
    setTaskIdToDelete(id);
    setIsDeleteOpen(true);
  };

  const handleConfirmDeleteTask = async () => {
    if (!taskIdToDelete) return;

    const task = allTasks.find((t) => t.id === taskIdToDelete);
    if (!task) return;

    if (!task.lead_id) {
      toast.error("Task has no associated lead");
      setIsDeleteOpen(false);
      setTaskIdToDelete(null);
      return;
    }

    try {
      await deleteTask.mutateAsync({ taskId: taskIdToDelete, leadId: task.lead_id });
    } catch (error) {
      console.error("Failed to delete task:", error);
      // Toast error is handled by the mutation
    }

    setIsDeleteOpen(false);
    setTaskIdToDelete(null);
  };

  const handleFormSubmit = async (payload: CreateTaskPayload, leadId: string) => {
    if (!leadId) {
      toast.error("Please select a lead to associate with this task");
      return;
    }

    try {
      if (taskToEdit) {
        // Update existing task
        await updateTask.mutateAsync({
          taskId: taskToEdit.id,
          leadId: leadId,
          payload: {
            title: payload.title,
            description: payload.description,
            due_at: payload.due_at,
            priority: payload.priority,
            assigned_to: payload.assigned_to,
          },
        });
      } else {
        // Create new task
        await createTask.mutateAsync(payload);
      }
      setIsFormOpen(false);
      setTaskToEdit(null);
    } catch (error) {
      console.error("Failed to save task:", error);
      // Toast error is handled by the mutation
    }
  };

  const handleEditTaskClick = (task: TaskData) => {
    setTaskToEdit(task);
    setIsFormOpen(true);
  };

  const handleFormOpenChange = (open: boolean) => {
    setIsFormOpen(open);
    if (!open) {
      setTaskToEdit(null);
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    setDraggedTaskId(String(event.active.id));
  };

  const handleDragEnd = (_event: DragEndEvent) => {
    setDraggedTaskId(null);
  };

  // ── Render ────────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Tasks Table/Kanban with Integrated Toolbar */}
      <div className="bg-white border border-[#e2e6f0] overflow-hidden shadow-sm">
        {/* Toolbar (Tabs + Filters + View Switcher) */}
        <div className="p-5 border-b border-border bg-white space-y-4">
          {/* Tabs + View Switcher + Create Button Row */}
          <div className="flex items-center justify-between gap-4">
            {/* Tabs */}
            <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl">
              {(["All Tasks", "My Tasks", "Overdue", "Today"] as const).map((tab) => {
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    onClick={() => {
                      setActiveTab(tab);
                      setCurrentPage(1);
                    }}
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

            {/* Right side: View Switcher + Create Button */}
            <div className="flex items-center gap-3 shrink-0">
              {/* View Switcher */}
              <div className="border border-[#e2e6f0] rounded-lg p-0.5 flex items-center bg-slate-50/50 h-9">
                <button
                  onClick={() => setViewMode("Kanban")}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer h-full border ${
                    viewMode === "Kanban"
                      ? "bg-white text-slate-900 shadow-sm border-slate-200/40"
                      : "text-slate-600 hover:text-slate-900 border-transparent"
                  }`}
                  title="Kanban View"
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
                  title="Table View"
                >
                  <List className="h-3.5 w-3.5" /> Table
                </button>
              </div>

              {/* Create Task Button */}
              <Button
                onClick={() => setIsFormOpen(true)}
                className="bg-black hover:bg-zinc-800 text-white font-semibold text-sm h-9 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-sm border-none"
              >
                <Plus className="h-4 w-4" />
                Create Task
              </Button>
            </div>
          </div>

          {/* Filters Row */}
          <TaskFiltersPresenter
            filters={filters}
            onFilterChange={handleFilterChange}
            teamMembers={teamMembers}
            onClearFilters={handleClearFilters}
          />
        </div>

        {/* Table or Kanban Content */}
        {viewMode === "Table" ? (
          <TaskTablePresenter
            tasks={paginatedTasks}
            isLoading={isLoading}
            searchQuery={filters.search}
            onDeleteClick={handleDeleteTaskClick}
            onEditClick={handleEditTaskClick}
            onToggleStatus={handleToggleStatus}
            sortOrder={sortOrder}
            onToggleSort={handleToggleSort}
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredTasks.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={setItemsPerPage}
            onAddClick={() => setIsFormOpen(true)}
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
            onEditClick={handleEditTaskClick}
            onToggleStatus={handleToggleStatus}
            teamMembers={teamMembers}
            onAssignTask={handleAssignTask}
            onReorderTasks={handleReorderTasks}
            sections={sections}
            onAddSection={addSection}
          />
        )}
      </div>

      <TaskFormDialogPresenter
        isOpen={isFormOpen}
        onOpenChange={handleFormOpenChange}
        onSubmit={handleFormSubmit}
        isSubmitting={createTask.isCreating || updateTask.isUpdating}
        relatedOptions={relatedOptions}
        teamMembers={teamMembers}
        taskToEdit={taskToEdit}
      />

      <TaskDeleteDialogPresenter
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onConfirm={handleConfirmDeleteTask}
      />
    </div>
  );
}