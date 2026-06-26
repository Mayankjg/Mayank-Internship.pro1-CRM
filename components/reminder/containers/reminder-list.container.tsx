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
import { useMembers } from "@/hooks/use-member";
import type { ReminderData } from "@/types/reminder/reminder.api";
import { useReminderListQueryParams } from "./use-reminder-list-query-params";

export function ReminderListContainer() {
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId     = activeOrg?.id || "";
  const { getModuleCapabilities } = useCurrentPermissions();
  const reminderCapabilities = getModuleCapabilities("reminders");
  const canWriteReminders = reminderCapabilities.write;
  const canDeleteReminders = reminderCapabilities.delete;
  const [searchQuery,  setSearchQuery]  = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [filters,      setFilters]      = useState<ReminderFilterValues>({
    assignedTo: [],
    createdBy: [],
    timing: null,
  });
  const [currentPage,  setCurrentPage]  = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);

  const apiParams = useReminderListQueryParams({
    activeTab,
    searchValue: searchQuery,
    filters,
    currentPage,
    itemsPerPage,
  });

  const remindersQuery = useReminders(orgId, apiParams);
  const allReminders: ReminderData[] = useMemo(
    () => remindersQuery.data?.reminders ?? [],
    [remindersQuery.data]
  );
  const reminders = allReminders;
  const membersQuery = useMembers(orgId);
  const members = useMemo(
    () => (membersQuery.data?.members ?? []).map((m) => ({
      id:   m.user.id,
      name: m.user.name ?? m.user.email,
      role: m.role.name,
    })),
    [membersQuery.data]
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

  const handleFilterChange = (key: keyof ReminderFilterValues, value: ReminderFilterValues[keyof ReminderFilterValues]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };
  const handleClearFilters = () => { 
    setFilters({
      assignedTo: [],
      createdBy: [],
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
      await createReminder.mutateAsync({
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

  const handleAssign = (reminderId: string, leadId: string | null, memberId: string | null) => {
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
        onTitleChange={setFormTitle}
        onDescriptionChange={setFormDescription}
        onRemindDateChange={setFormRemindDate}
        onRemindTimeChange={setFormRemindTime}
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
