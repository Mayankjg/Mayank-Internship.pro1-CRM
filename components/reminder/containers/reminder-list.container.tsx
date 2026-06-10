"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { useOrgStore } from "@/stores/org-store";
import { ReminderHeaderPresenter }      from "../presenters/reminder-header.presenter";
import { ReminderSearchPresenter }      from "../presenters/reminder-search.presenter";
import { ReminderFiltersPresenter,
         DEFAULT_REMINDER_FILTERS }      from "../presenters/reminder-filters.presenter";
import type { ReminderFilterValues }    from "../presenters/reminder-filters.presenter";
import { ReminderTablePresenter }       from "../presenters/reminder-table.presenter";
import { ReminderFormDialogPresenter }  from "../presenters/reminder-form-dialog.presenter";
import { ReminderDeleteDialogPresenter } from "../presenters/reminder-delete-dialog.presenter";
import {
  useReminders,
  useCreateReminder,
  useUpdateReminder,
  useMarkReminderDone,
  useReopenReminder,
  useDeleteReminder,
} from "@/hooks/use-reminder";
import { useLeads } from "@/hooks/use-lead";
import { useMembers } from "@/hooks/use-member";
import type { ReminderData } from "@/types/reminder/reminder.api";

export function ReminderListContainer() {
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId     = activeOrg?.id || "";

  // ── Search, Filters & Pagination ────────────────────────────────────────
  const [searchQuery,  setSearchQuery]  = useState("");
  const [filters,      setFilters]      = useState<ReminderFilterValues>(DEFAULT_REMINDER_FILTERS);
  const [currentPage,  setCurrentPage]  = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);

  const apiParams = useMemo(() => {
    const p: Record<string, any> = { page: currentPage, limit: itemsPerPage };
    if (filters.status     !== "all") p.status      = filters.status;
    if (filters.assignedTo !== "all") p.assigned_to = filters.assignedTo;
    if (filters.leadId     !== "all") p.lead_id     = filters.leadId;
    return p;
  }, [currentPage, itemsPerPage, filters]);

  const remindersQuery = useReminders(orgId, apiParams);
  const reminders: ReminderData[] = (remindersQuery.data?.reminders ?? []).filter((r) => {
    // 1. Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (!r.title.toLowerCase().includes(q) && !r.lead_title?.toLowerCase().includes(q)) return false;
    }

    // 2. Created By Filter (client-side)
    if (filters.createdBy !== "all" && r.created_by !== filters.createdBy) return false;

    // 3. Timing and Overdue Filters (client-side)
    const remindAt = new Date(r.remind_at);
    const now = new Date();
    
    // Overdue check
    if (filters.showOverdueOnly) {
      if (r.status === "completed") return false;
      if (remindAt >= now) return false; // not overdue
    }

    // Timing check
    if (filters.timing !== "all") {
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const remDay = new Date(remindAt.getFullYear(), remindAt.getMonth(), remindAt.getDate());

      if (filters.timing === "today") {
        if (remDay.getTime() !== today.getTime()) return false;
      } else if (filters.timing === "tomorrow") {
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        if (remDay.getTime() !== tomorrow.getTime()) return false;
      } else if (filters.timing === "this-week") {
        const nextWeek = new Date(today);
        nextWeek.setDate(nextWeek.getDate() + 7);
        if (remDay < today || remDay > nextWeek) return false;
      } else if (filters.timing === "next-week") {
        const nextWeek = new Date(today);
        nextWeek.setDate(nextWeek.getDate() + 7);
        const weekAfter = new Date(today);
        weekAfter.setDate(weekAfter.getDate() + 14);
        if (remDay < nextWeek || remDay > weekAfter) return false;
      }
    }

    return true;
  });

  // ── Members for Assigned To / Created By filters ───────────────────────────
  const membersQuery = useMembers(orgId);
  const members = useMemo(
    () => (membersQuery.data?.members ?? []).map((m) => ({ id: m.user.id, name: m.user.name ?? m.user.email })),
    [membersQuery.data]
  );

  // ── Leads for Lead filter ───────────────────────────────────────────────────
  const leadsQuery = useLeads(orgId, { limit: 100 });
  const leads = useMemo(
    () => (leadsQuery.data?.leads ?? []).map((l) => ({ id: l.id, title: l.title })),
    [leadsQuery.data]
  );

  // ── Mutations ────────────────────────────────────────────────────────────────
  const createReminder  = useCreateReminder(orgId);
  const updateReminder  = useUpdateReminder(orgId);
  const markDone        = useMarkReminderDone(orgId);
  const reopen          = useReopenReminder(orgId);
  const deleteReminder  = useDeleteReminder(orgId);

  // ── Per-row loading state (track which row is in flight) ─────────────────────
  const [markingDoneId, setMarkingDoneId] = useState<string | null>(null);
  const [reopeningId,   setReopeningId]   = useState<string | null>(null);
  const [deletingId,    setDeletingId]    = useState<string | null>(null);
  const [assigningId,   setAssigningId]   = useState<string | null>(null);

  // ── Form dialog state ────────────────────────────────────────────────────────
  const [isFormOpen,       setIsFormOpen]       = useState(false);
  const [currentReminder,  setCurrentReminder]  = useState<ReminderData | null>(null);
  const [formTitle,        setFormTitle]        = useState("");
  const [formDescription,  setFormDescription]  = useState("");
  const [formRemindDate,   setFormRemindDate]   = useState("");
  const [formRemindTime,   setFormRemindTime]   = useState("");
  const [formLeadId,       setFormLeadId]       = useState("");

  // ── Delete dialog state ──────────────────────────────────────────────────────
  const [isDeleteOpen,    setIsDeleteOpen]    = useState(false);
  const [deleteTarget,    setDeleteTarget]    = useState<ReminderData | null>(null);

  // ── Pagination helpers — use server-provided values ─────────────────────────
  const pagination = remindersQuery.data?.pagination;
  const totalItems = pagination?.total       ?? 0;
  const totalPages = pagination?.total_pages ?? 1;

  const handleSearchChange = (v: string) => { setSearchQuery(v); setCurrentPage(1); };
  const handlePageChange   = (p: number) => setCurrentPage(p);
  const handleIPPChange    = (n: number) => { setItemsPerPage(n); setCurrentPage(1); };

  const handleFilterChange = (partial: Partial<ReminderFilterValues>) => {
    setFilters((prev) => ({ ...prev, ...partial }));
    setCurrentPage(1);
  };
  const handleClearFilters = () => { setFilters(DEFAULT_REMINDER_FILTERS); setCurrentPage(1); };

  // ── Form helpers ─────────────────────────────────────────────────────────────
  const resetForm = () => {
    setFormTitle("");
    setFormDescription("");
    setFormRemindDate("");
    setFormRemindTime("");
    setFormLeadId("");
    setCurrentReminder(null);
  };

  const openCreate = () => {
    resetForm();
    setIsFormOpen(true);
  };

  const openEdit = (reminder: ReminderData) => {
    setCurrentReminder(reminder);
    setFormTitle(reminder.title);
    setFormDescription(reminder.description ?? "");
    const dt = new Date(reminder.remind_at);
    setFormRemindDate(dt.toISOString().split("T")[0]);
    setFormRemindTime(dt.toTimeString().slice(0, 5));
    setFormLeadId(reminder.lead_id);
    setIsFormOpen(true);
  };

  const handleSubmit = async () => {
    if (!formTitle.trim() || !formRemindDate || !formRemindTime) {
      toast.error("Title, date and time are required.");
      return;
    }
    const remind_at = new Date(`${formRemindDate}T${formRemindTime}:00`).toISOString();

    if (currentReminder) {
      await updateReminder.mutateAsync({
        reminderId: currentReminder.id,
        leadId:     currentReminder.lead_id,
        payload:    { title: formTitle, description: formDescription || undefined, remind_at },
      });
    } else {
      if (!formLeadId.trim()) { toast.error("Lead ID is required."); return; }
      await createReminder.mutateAsync({
        lead_id:     formLeadId.trim(),
        title:       formTitle,
        description: formDescription || undefined,
        remind_at,
      });
    }
    setIsFormOpen(false);
    resetForm();
  };

  // ── Mark done ────────────────────────────────────────────────────────────────
  const handleMarkDone = async (reminder: ReminderData) => {
    setMarkingDoneId(reminder.id);
    try {
      await markDone.mutateAsync({ reminderId: reminder.id, leadId: reminder.lead_id });
    } finally {
      setMarkingDoneId(null);
    }
  };

  // ── Reopen ───────────────────────────────────────────────────────────────────
  const handleReopen = async (reminder: ReminderData) => {
    setReopeningId(reminder.id);
    try {
      await reopen.mutateAsync({ reminderId: reminder.id, leadId: reminder.lead_id });
    } finally {
      setReopeningId(null);
    }
  };

  // ── Delete ───────────────────────────────────────────────────────────────────
  const handleDeleteClick   = (reminder: ReminderData) => { setDeleteTarget(reminder); setIsDeleteOpen(true); };
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeletingId(deleteTarget.id);
    try {
      await deleteReminder.mutateAsync({ reminderId: deleteTarget.id, leadId: deleteTarget.lead_id });
    } finally {
      setDeletingId(null);
      setIsDeleteOpen(false);
      setDeleteTarget(null);
    }
  };

  const handleAssign = (reminderId: string, leadId: string, memberId: string | null) => {
    if (!memberId) return;
    setAssigningId(reminderId);
    updateReminder.mutate(
      { reminderId, leadId, payload: { assigned_to: memberId } },
      { onSettled: () => setAssigningId(null) }
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <ReminderHeaderPresenter onAddClick={openCreate} />

      <ReminderSearchPresenter value={searchQuery} onChange={handleSearchChange} />

      <ReminderFiltersPresenter
        filters={filters}
        members={members}
        leads={leads}
        onFilterChange={handleFilterChange}
        onClearFilters={handleClearFilters}
      />

      <ReminderTablePresenter
        reminders={reminders}
        isLoading={remindersQuery.isLoading}
        teamMembers={members}
        onEdit={openEdit}
        onDelete={handleDeleteClick}
        onMarkDone={handleMarkDone}
        onReopen={handleReopen}
        onAssign={handleAssign}
        markingDoneId={markingDoneId}
        reopeningId={reopeningId}
        deletingId={deletingId}
        assigningId={assigningId}
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        itemsPerPage={itemsPerPage}
        onPageChange={handlePageChange}
        onItemsPerPageChange={handleIPPChange}
      />

      <ReminderFormDialogPresenter
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        reminder={currentReminder}
        formTitle={formTitle}
        formDescription={formDescription}
        formRemindDate={formRemindDate}
        formRemindTime={formRemindTime}
        formLeadId={formLeadId}
        onTitleChange={setFormTitle}
        onDescriptionChange={setFormDescription}
        onRemindDateChange={setFormRemindDate}
        onRemindTimeChange={setFormRemindTime}
        onLeadIdChange={setFormLeadId}
        onSubmit={handleSubmit}
        isSubmitting={currentReminder ? updateReminder.isPending : createReminder.isPending}
      />

      <ReminderDeleteDialogPresenter
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onConfirm={handleConfirmDelete}
        isDeleting={!!deletingId}
      />
    </div>
  );
}
