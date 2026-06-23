"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { useOrgStore } from "@/stores/org-store";
import { useCurrentPermissions } from "@/hooks/use-current-permissions";
import { ReminderToolbarPresenter } from "@/components/reminder/presenters/reminder-toolbar.presenter";
import type { ReminderTabCounts } from "@/components/reminder/presenters/reminder-tabs.presenter";
import type { ReminderFilterValues } from "@/components/reminder/presenters/reminder-filters-compact.presenter";
import { ReminderTablePresenter }       from "@/components/reminder/presenters/reminder-table.presenter";
import { ReminderFormDialogPresenter }  from "@/components/reminder/presenters/reminder-form-dialog.presenter";
import { ReminderDeleteDialogPresenter } from "@/components/reminder/presenters/reminder-delete-dialog.presenter";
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
  const { getModuleCapabilities } = useCurrentPermissions();
  const reminderCapabilities = getModuleCapabilities("reminders");
  const canWriteReminders = reminderCapabilities.write;
  const canDeleteReminders = reminderCapabilities.delete;

  // ── Search, Filters & Pagination ────────────────────────────────────────
  const [searchQuery,  setSearchQuery]  = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [filters,      setFilters]      = useState<ReminderFilterValues>({
    assignedTo: [],
    createdBy: [],
    leadId: [],
    timing: null,
  });
  const [currentPage,  setCurrentPage]  = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);

  const apiParams = useMemo(() => {
    const p: Record<string, any> = { page: currentPage, limit: itemsPerPage };
    
    // Tab-based filtering
    if (activeTab === "Pending") p.status = "pending";
    if (activeTab === "Completed") p.status = "completed";
    
    // Array filters - take first element if any
    if (filters.assignedTo.length > 0) p.assigned_to = filters.assignedTo[0];
    if (filters.leadId.length > 0) p.lead_id = filters.leadId[0];
    
    return p;
  }, [currentPage, itemsPerPage, activeTab, filters]);

  const remindersQuery = useReminders(orgId, apiParams);
  const allReminders: ReminderData[] = remindersQuery.data?.reminders ?? [];
  
  // Client-side filtering
  const reminders = useMemo(() => {
    return allReminders.filter((r) => {
      // 1. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!r.title.toLowerCase().includes(q) && !r.lead_title?.toLowerCase().includes(q)) return false;
      }

      // 2. Tab filtering (Today, Overdue)
      const remindAt = new Date(r.remind_at);
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const remDay = new Date(remindAt.getFullYear(), remindAt.getMonth(), remindAt.getDate());

      if (activeTab === "Today") {
        if (remDay.getTime() !== today.getTime()) return false;
      } else if (activeTab === "Overdue") {
        if (r.status === "completed" || remindAt >= now) return false;
      }

      // 3. Created By Filter (client-side)
      if (filters.createdBy.length > 0 && !filters.createdBy.includes(r.created_by)) return false;

      // 4. Timing Filter (client-side)
      if (filters.timing) {
        if (filters.timing === "today") {
          if (remDay.getTime() !== today.getTime()) return false;
        } else if (filters.timing === "tomorrow") {
          const tomorrow = new Date(today);
          tomorrow.setDate(tomorrow.getDate() + 1);
          if (remDay.getTime() !== tomorrow.getTime()) return false;
      } else if (filters.timing === "this-week") {
        const nextWeek = new Date(today);
        nextWeek.setDate(nextWeek.getDate() + 7);
        if (remDay < today || remDay >= nextWeek) return false;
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
  }, [allReminders, searchQuery, activeTab, filters]);

  // ── Members for Assigned To / Created By filters ───────────────────────────
  const membersQuery = useMembers(orgId);
  const members = useMemo(
    () => (membersQuery.data?.members ?? []).map((m) => ({
      id:   m.user.id,
      name: m.user.name ?? m.user.email,
      role: m.role.name,
    })),
    [membersQuery.data]
  );

  // ── Leads for Lead filter ───────────────────────────────────────────────────
  const leadsQuery = useLeads(orgId, { limit: 25 });
  const leads = useMemo(
    () => (leadsQuery.data?.leads ?? []).map((l) => ({ id: l.id, title: l.title })),
    [leadsQuery.data]
  );

  // Transform leads for the form dialog with contact name if available
  const leadOptionsForForm = useMemo(
    () => (leadsQuery.data?.leads ?? []).map((l) => ({
      id: l.id,
      title: l.title,
      contactName: l.contact_name ? l.contact_name.trim() : undefined,
    })),
    [leadsQuery.data]
  );

  // ── Tab Counts ──────────────────────────────────────────────────────────────
  const tabCounts: ReminderTabCounts = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    return {
      All: allReminders.length,
      Pending: allReminders.filter(r => r.status === "pending").length,
      Today: allReminders.filter(r => {
        const remDay = new Date(r.remind_at);
        const remDate = new Date(remDay.getFullYear(), remDay.getMonth(), remDay.getDate());
        return remDate.getTime() === today.getTime();
      }).length,
      Overdue: allReminders.filter(r => {
        return r.status !== "completed" && new Date(r.remind_at) < now;
      }).length,
      Completed: allReminders.filter(r => r.status === "completed").length,
    };
  }, [allReminders]);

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

  const handleFilterChange = (key: keyof ReminderFilterValues, value: any) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };
  const handleClearFilters = () => { 
    setFilters({
      assignedTo: [],
      createdBy: [],
      leadId: [],
      timing: null,
    }); 
    setCurrentPage(1); 
  };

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
    if (!canWriteReminders) return;
    resetForm();
    setIsFormOpen(true);
  };

  const openEdit = (reminder: ReminderData) => {
    if (!canWriteReminders) return;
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
    if (!canWriteReminders) return;
    if (!formTitle.trim() || !formRemindDate || !formRemindTime) {
      toast.error("Title, date and time are required.");
      return;
    }
    const remindAtDate = new Date(`${formRemindDate}T${formRemindTime}:00`);
    if (isNaN(remindAtDate.getTime())) {
      toast.error("Invalid date or time format.");
      return;
    }
    const remind_at = remindAtDate.toISOString();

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
    if (!canWriteReminders) return;
    setMarkingDoneId(reminder.id);
    try {
      await markDone.mutateAsync({ reminderId: reminder.id, leadId: reminder.lead_id });
    } finally {
      setMarkingDoneId(null);
    }
  };

  // ── Reopen ───────────────────────────────────────────────────────────────────
  const handleReopen = async (reminder: ReminderData) => {
    if (!canWriteReminders) return;
    setReopeningId(reminder.id);
    try {
      await reopen.mutateAsync({ reminderId: reminder.id, leadId: reminder.lead_id });
    } finally {
      setReopeningId(null);
    }
  };

  // ── Delete ───────────────────────────────────────────────────────────────────
  const handleDeleteClick   = (reminder: ReminderData) => { if (!canDeleteReminders) return; setDeleteTarget(reminder); setIsDeleteOpen(true); };
  const handleConfirmDelete = async () => {
    if (!canDeleteReminders) return;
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
    if (!canWriteReminders) return;
    if (!memberId) return;
    setAssigningId(reminderId);
    updateReminder.mutate(
      { reminderId, leadId, payload: { assigned_to: memberId } },
      { onSettled: () => setAssigningId(null) }
    );
  };

  return (
    <div className="flex flex-col gap-0">
      <ReminderToolbarPresenter
        activeTab={activeTab}
        onTabChange={setActiveTab}
        tabCounts={tabCounts}
        searchValue={searchQuery}
        onSearchChange={handleSearchChange}
        filters={filters}
        onFilterChange={handleFilterChange}
        onClearFilters={handleClearFilters}
        members={members}
        leads={leads}
        onAddReminderClick={canWriteReminders ? openCreate : undefined}
      />

      <ReminderTablePresenter
        reminders={reminders}
        isLoading={remindersQuery.isLoading}
        searchQuery={searchQuery}
        teamMembers={members}
        onEdit={canWriteReminders ? openEdit : undefined}
        onDelete={canDeleteReminders ? handleDeleteClick : undefined}
        onMarkDone={canWriteReminders ? handleMarkDone : undefined}
        onReopen={canWriteReminders ? handleReopen : undefined}
        onAssign={canWriteReminders ? handleAssign : undefined}
        markingDoneId={markingDoneId}
        reopeningId={reopeningId}
        deletingId={deletingId}
        assigningId={assigningId}
        onAddClick={canWriteReminders ? openCreate : undefined}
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
        leadOptions={leadOptionsForForm}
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
