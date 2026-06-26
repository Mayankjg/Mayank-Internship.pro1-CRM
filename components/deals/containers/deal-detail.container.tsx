"use client";

import React, { useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useOrgStore } from "@/stores/org-store";
import { useCurrentPermissions } from "@/hooks/use-current-permissions";
import { parsePhoneNumber } from "@/lib/utils/phone";
import { useDeal, useUpdateDeal, useChangeDealStage, dealKeys } from "@/hooks/use-deal";
import {
  useDealTasks,
  useCreateDealTask,
  useMarkDealTaskDone,
  useReopenDealTask,
  useDealReminders,
  useCreateDealReminder,
  useMarkDealReminderDone,
  useReopenDealReminder,
  useDealNotes,
  useCreateDealNote,
  useDealActivities,
  useAttachDealTag,
  useDetachDealTag,
  dealSubKeys,
  useDealProducts,
  useDealTags,
  useCreateDealProduct,
  useDeleteDealProduct,
} from "@/hooks/use-deal-sub";
import { useMembers } from "@/hooks/use-member";
import { useContacts, useUpdateContact } from "@/hooks/use-contact";
import { useProducts } from "@/hooks/use-product";
import { DealDetailPresenter } from "../presenters/deal-detail.presenter";
import type { DealStage } from "@/types";
import { DEAL_STAGE } from "@/types";
import type { DealProductRowValue } from "../presenters/deal-form-dialog.presenter";
import type {
  Task,
  ReminderItem,
  NoteItem,
  TimelineGroup,
  TimelineEvent,
  Priority,
  DealInfo,
  TaskFormData,
  ReminderFormData,
  ProductFormData,
  ContactFormData,
} from "../profile/types";

const EMPTY_DEAL_INFO: DealInfo = {
  id: "",
  assignedToId: null,
  name: "Unknown",
  initials: "?",
  company: "N/A",
  status: DEAL_STAGE.NEW,
  priority: "Warm",
  source: "Database",
  pipeline: "Sales Pipeline",
  stage: "New",
  assignee: "Unassigned",
  tag: "Enterprise",
  score: 0,
  scoreLabel: "Low",
  email: "N/A",
  phone: "N/A",
  website: "N/A",
  address: "N/A",
  countryCode: "N/A",
  createdAt: "N/A",
  lastContacted: "N/A",
  nextFollowUp: "N/A",
  engagement: "Medium",
  activity: "Medium",
  estClose: "N/A",
  probability: 0,
  tags: [],
  products: [],
  reminder: {
    title: "No upcoming reminder",
    date: "N/A",
    description: "N/A",
  },
};

const getInitials = (name: string | null | undefined): string => {
  if (!name) return "?";
  const parts = name.trim().split(" ");
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
};

const formatDate = (dateString: string | null): string => {
  if (!dateString) return "N/A";
  try {
    return new Date(dateString).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "N/A";
  }
};

const normalizeDialCode = (value: string | null | undefined): string | null => {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  return trimmed.startsWith("+") ? trimmed : `+${trimmed}`;
};

const splitPhoneNumber = (phone: string | null | undefined): { phone: string; countryCode: string | null } => {
  if (!phone?.trim()) return { phone: "N/A", countryCode: null };

  const parsed = parsePhoneNumber(phone);

  return {
    phone: parsed.phoneNumber || phone.trim(),
    countryCode: parsed.dialCode,
  };
};
const getNoteContent = (content: unknown): string => {
  if (typeof content === "string") return content;
  if (content && typeof content === "object" && "content" in content) {
    const nestedContent = (content as { content?: unknown }).content;
    return typeof nestedContent === "string" ? nestedContent : "";
  }
  return "";
};

export function DealDetailContainer() {
  const router = useRouter();
  const params = useParams();
  const queryClient = useQueryClient();
  const dealId = params.id as string;

  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId = activeOrg?.id || "";
  const { getModuleCapabilities } = useCurrentPermissions();
  const dealCapabilities = getModuleCapabilities("deals");
  const canWriteDeals = dealCapabilities.write;

  // Form states for Edit Dialog
  const [isEditOpen, setIsEditOpen] = useState(false);

  // Queries
  const { data: deal, isLoading, error } = useDeal(orgId, dealId);
  const { data: membersData } = useMembers(orgId);
  const { data: contactsQuery } = useContacts(orgId);
  const { data: productsQuery } = useProducts(orgId);

  // Sub-resource queries
  const { data: dealTasks = { rows: [], total: 0 } } = useDealTasks(orgId, dealId);
  const { data: dealReminders = [] } = useDealReminders(orgId, dealId);
  const { data: dealNotes = [] } = useDealNotes(orgId, dealId);
  const { data: dealActivities = { activities: [], pagination: null } } = useDealActivities(orgId, dealId);
  const { data: dealProducts = [] } = useDealProducts(orgId, dealId);
  const { data: dealTags = [] } = useDealTags(orgId, dealId);

  // Mutations
  const updateDeal = useUpdateDeal(orgId);
  const changeStage = useChangeDealStage(orgId);
  const updateContact = useUpdateContact(orgId, deal?.contact_id || "");

  const createTaskMutation = useCreateDealTask(orgId);
  const markTaskDoneMutation = useMarkDealTaskDone(orgId);
  const reopenTaskMutation = useReopenDealTask(orgId);

  const createReminderMutation = useCreateDealReminder(orgId);
  const markReminderDoneMutation = useMarkDealReminderDone(orgId);
  const reopenReminderMutation = useReopenDealReminder(orgId);

  const createNoteMutation = useCreateDealNote(orgId);
  const attachTagMutation = useAttachDealTag(orgId);
  const detachTagMutation = useDetachDealTag(orgId);
  const createProductMutation = useCreateDealProduct(orgId);
  const deleteProductMutation = useDeleteDealProduct(orgId);

  const [formTitle, setFormTitle] = useState("");
  const [formAmount, setFormAmount] = useState("");
  const [formCurrency, setFormCurrency] = useState("INR");
  const [formProbability, setFormProbability] = useState("");
  const [formCloseDate, setFormCloseDate] = useState("");
  const [formContact, setFormContact] = useState("none");
  const [formAssignedTo, setFormAssignedTo] = useState("unassigned");
  const [formNotes, setFormNotes] = useState("");
  const [formStage, setFormStage] = useState<DealStage>(DEAL_STAGE.NEW);
  const [formLostReason, setFormLostReason] = useState("");
  const [formProducts, setFormProducts] = useState<DealProductRowValue[]>([]);

  // Memoized option arrays
  const teamMembers = useMemo(() => {
    return (membersData?.members || []).map((m) => ({
      id: m.user.id,
      name: m.user.name,
      role: m.role.name,
    }));
  }, [membersData]);

  const contactsList = useMemo(() => {
    return (contactsQuery?.contacts || []).map((c) => ({
      id: c.id,
      name: c.full_name || [c.first_name, c.last_name].filter(Boolean).join(" ") || "Unnamed Contact",
    }));
  }, [contactsQuery]);

  const productOptions = useMemo(() => {
    return (productsQuery?.products || []).map((p) => ({
      id: p.id,
      name: p.name,
      price: p.price.toString(),
      currency: p.currency,
    }));
  }, [productsQuery]);

  // Priority mapping
  const priority = useMemo<Priority>(() => {
    const rawPriority = deal?.priority?.toLowerCase();
    if (rawPriority === "hot" || rawPriority === "warm" || rawPriority === "cold") {
      return (rawPriority.charAt(0).toUpperCase() + rawPriority.slice(1)) as Priority;
    }
    return "Warm";
  }, [deal?.priority]);

  // Tasks mapping
  const tasks = useMemo<Task[]>(() => {
    const rows = dealTasks?.rows || [];
    return rows.map((task) => ({
      id: task.id,
      name: task.title,
      due: task.due_at ? formatDate(task.due_at) : "N/A",
      done: task.status === "completed",
    }));
  }, [dealTasks]);

  // Reminders mapping
  const reminders = useMemo<ReminderItem[]>(() => {
    return dealReminders.map((r) => {
      let dueDate = "N/A";
      let dueTime = "N/A";
      if (r.remind_at) {
        try {
          const d = new Date(r.remind_at);
          dueDate = formatDate(r.remind_at);
          dueTime = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
        } catch {
          // ignore
        }
      }
      return {
        id: r.id,
        title: r.title,
        description: r.description || "No description",
        dueDate,
        dueTime,
        status: r.status === "completed" ? "done" : "pending",
      };
    });
  }, [dealReminders]);

  const nextReminder = useMemo(() => {
    return reminders.find((r) => r.status === "pending") || null;
  }, [reminders]);

  // Notes mapping
  const notes = useMemo<NoteItem[]>(() => {
    const list = dealNotes.map((note, index) => {
      const parsedId = parseInt(note.id, 10);
      return {
        id: isNaN(parsedId) ? Date.parse(note.created_at) || index : parsedId,
        author: note.created_by_name || "System",
        authorInitials: getInitials(note.created_by_name),
        content: getNoteContent(note.content),
        timestamp: formatDate(note.created_at),
      };
    });
    return list;
  }, [dealNotes]);

  // Timeline / Activity mapping
  const timeline = useMemo<TimelineGroup[]>(() => {
    const groupedByDate: Record<string, TimelineEvent[]> = {};

    const sortedActivities = [...dealActivities.activities].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    sortedActivities.forEach((activity) => {
      let activityDate: Date;
      try {
        activityDate = new Date(activity.created_at);
      } catch {
        activityDate = new Date();
      }

      const dateKey = activityDate.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });

      const getActivityStyle = (action: string) => {
        const a = action.toLowerCase();
        if (a.includes("note") || a.includes("created"))
          return { iconBg: "#ECFDF5", iconColor: "#10B981", icon: "ti-pencil" };
        if (a.includes("reminder") || a.includes("follow"))
          return { iconBg: "#FFFBEB", iconColor: "#F59E0B", icon: "ti-bell" };
        if (a.includes("assign") || a.includes("owner"))
          return { iconBg: "#EFF6FF", iconColor: "#3B82F6", icon: "ti-arrow-right" };
        if (a.includes("status") || a.includes("stage"))
          return { iconBg: "#F3E8FF", iconColor: "#A855F7", icon: "ti-refresh" };
        if (a.includes("task"))
          return { iconBg: "#DBEAFE", iconColor: "#3B82F6", icon: "ti-checkbox" };
        return { iconBg: "#EEF1FE", iconColor: "#4F6EF7", icon: "ti-plus" };
      };

      const getEnhancedDescription = (a: typeof activity): string => {
        const uuidPattern = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
        if (uuidPattern.test(a.description) && (a.action.toLowerCase() === "deal.assigned" || a.action.toLowerCase().includes("assign"))) {
          const toUserId = (a.metadata.assigned_to as string) || (a.metadata.to as string);
          if (toUserId) {
            const name = teamMembers.find((m) => m.id === toUserId)?.name;
            if (name) return `Deal assigned to ${name}`;
          }
        }
        return a.description;
      };

      const event: TimelineEvent = {
        ...getActivityStyle(activity.action),
        title: activity.action,
        sub: getEnhancedDescription(activity),
        time: activityDate.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }),
      };

      if (!groupedByDate[dateKey]) groupedByDate[dateKey] = [];
      groupedByDate[dateKey].push(event);
    });

    return Object.entries(groupedByDate)
      .map(([date, events]) => ({ date, events }))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [dealActivities, teamMembers]);

  // Handlers
  const handleAssigneeChange = async (memberId: string | null) => {
    if (!deal) return;
    try {
      await updateDeal.mutateAsync({
        dealId,
        payload: { assigned_to: memberId },
      });
      queryClient.invalidateQueries({ queryKey: dealSubKeys.activities(orgId, dealId) });
    } catch (err) {
      console.error("Failed to update deal assignee:", err);
    }
  };

  const handleStageChange = async (stage: DealStage) => {
    if (!deal) return;
    try {
      await changeStage.mutateAsync({
        dealId,
        payload: { stage },
      });
      queryClient.invalidateQueries({ queryKey: dealSubKeys.activities(orgId, dealId) });
    } catch (err) {
      console.error("Failed to update deal stage:", err);
    }
  };

  const handleContactSave = async (data: ContactFormData) => {
    if (!deal?.contact_id) return;
    try {
      await updateContact.mutateAsync({
        email: data.email || null,
        phone: data.phone || null,
        company: data.company || null,
        website: data.website || null,
        source: data.source || null,
      });
      await queryClient.invalidateQueries({ queryKey: dealKeys.detail(orgId, dealId) });
    } catch (err) {
      console.error("Failed to update contact:", err);
    }
  };

  const handleSourceChange = async (source: string) => {
    if (!deal?.contact_id) return;
    try {
      await updateContact.mutateAsync({ source });
      await queryClient.invalidateQueries({ queryKey: dealKeys.detail(orgId, dealId) });
    } catch (err) {
      console.error("Failed to update deal contact source:", err);
    }
  };

  const handleSaveDeal = async () => {
    if (!deal) return;
    const amount = Number(formAmount);
    const probability = formProbability ? Number(formProbability) : undefined;
    const contact_id = formContact !== "none" ? formContact : null;
    const assigned_to = formAssignedTo !== "unassigned" ? formAssignedTo : null;

    try {
      await updateDeal.mutateAsync({
        dealId,
        payload: {
          title: formTitle,
          value: amount,
          currency: formCurrency,
          probability,
          close_date: formCloseDate || undefined,
          contact_id,
          assigned_to,
          notes: formNotes || undefined,
          lost_reason: formStage === DEAL_STAGE.LOST ? formLostReason || undefined : undefined,
        },
      });
      setIsEditOpen(false);
    } catch (err) {
      console.error("Failed to save deal details:", err);
    }
  };

  const handlePriorityChange = async (newPriority: Priority) => {
    if (!deal) return;
    try {
      await updateDeal.mutateAsync({
        dealId,
        payload: { priority: newPriority.toLowerCase() },
      });
    } catch (err) {
      console.error("Failed to update deal priority:", err);
    }
  };

  const initFormForEdit = () => {
    if (!deal) return;
    setFormTitle(deal.title);
    setFormAmount(deal.value.toString());
    setFormCurrency(deal.currency || "INR");
    setFormProbability(deal.probability?.toString() ?? "");
    setFormCloseDate(deal.close_date ? deal.close_date.split("T")[0] : "");
    setFormContact(deal.contact_id ?? "none");
    setFormAssignedTo(deal.assigned_to ?? "unassigned");
    setFormNotes(deal.notes ?? "");
    setFormStage(deal.stage);
    setFormLostReason(deal.lost_reason ?? "");
    setFormProducts(
      dealProducts.map((p) => ({
        product_id: p.product_id,
        quantity: p.quantity,
        unit_price: p.unit_price_default.toString(),
        discount: p.discount.toString(),
        note: p.note ?? "",
      }))
    );
  };

  const handleAddTask = async (taskData: TaskFormData) => {
    try {
      await createTaskMutation.mutateAsync({
        dealId,
        payload: {
          title: taskData.name,
          due_at: taskData.due ? new Date(taskData.due).toISOString() : undefined,
          description: taskData.description || undefined,
          assigned_to: taskData.assigned_to || undefined,
          priority: taskData.priority || undefined,
        },
      });
    } catch (err) {
      console.error("Failed to add task:", err);
    }
  };

  const handleToggleTask = async (taskId: string) => {
    const task = dealTasks?.rows?.find((t) => t.id === taskId);
    if (!task) return;
    try {
      if (task.status === "completed") {
        await reopenTaskMutation.mutateAsync({ taskId, dealId });
      } else {
        await markTaskDoneMutation.mutateAsync({ taskId, dealId });
      }
    } catch (err) {
      console.error("Failed to toggle task:", err);
    }
  };

  const handleAddReminder = async (reminderData: ReminderFormData) => {
    try {
      await createReminderMutation.mutateAsync({
        dealId,
        payload: {
          title: reminderData.title,
          remind_at: reminderData.date || undefined,
          description: reminderData.description || undefined,
          assigned_to: reminderData.assigned_to || undefined,
        },
      });
    } catch (err) {
      console.error("Failed to add reminder:", err);
    }
  };

  const handleToggleReminder = async (reminderId: string) => {
    const reminder = dealReminders.find((r) => r.id === reminderId);
    if (!reminder) return;
    try {
      if (reminder.status === "completed") {
        await reopenReminderMutation.mutateAsync({ reminderId, dealId });
      } else {
        await markReminderDoneMutation.mutateAsync({ reminderId, dealId });
      }
    } catch (err) {
      console.error("Failed to toggle reminder:", err);
    }
  };

  const handleAddNote = async (content: string) => {
    try {
      await createNoteMutation.mutateAsync({
        dealId,
        payload: { content },
      });
    } catch (err) {
      console.error("Failed to add note:", err);
    }
  };

  const handleAddTag = async (tagId: string, tagName: string) => {
    const tagExists = dealTags.some((tag) => tag.id === tagId);
    if (tagExists) {
      toast.info(`Tag "${tagName}" already exists`);
      return;
    }

    try {
      await attachTagMutation.mutateAsync({
        dealId,
        payload: { tag_id: tagId },
      });
    } catch (err) {
      console.error("Failed to attach tag:", err);
    }
  };

  const handleRemoveTag = async (tagId: string) => {
    try {
      await detachTagMutation.mutateAsync({
        dealId,
        tagId,
      });
    } catch (err) {
      console.error("Failed to detach tag:", err);
    }
  };

  const handleAddProduct = async (productData: ProductFormData) => {
    if (!productData.product_id) {
      toast.error("Product ID is required");
      return;
    }
    const productExists = dealProducts.some((p) => p.product_id === productData.product_id);
    if (productExists) {
      toast.info(`Product "${productData.name}" is already added`);
      return;
    }
    try {
      await createProductMutation.mutateAsync({
        dealId,
        payload: {
          product_id: productData.product_id,
          quantity: 1,
        },
      });
    } catch (err) {
      console.error("Failed to add product:", err);
    }
  };

  const handleRemoveProduct = async (productId: string) => {
    try {
      await deleteProductMutation.mutateAsync({
        dealId,
        productId,
      });
    } catch (err) {
      console.error("Failed to remove product:", err);
    }
  };

  // Map UIDeal properties into DealInfo structure
  const leadInfo: DealInfo = useMemo(() => {
    if (!deal) return EMPTY_DEAL_INFO;
    const phoneInfo = splitPhoneNumber(deal.contact_phone);
    const countryCode = normalizeDialCode(deal.contact_country_code) || phoneInfo.countryCode || "N/A";
    return {
      id: deal.id,
      assignedToId: deal.assigned_to,
      name: deal.contact_name || deal.title || "Unknown",
      initials: deal.contact_name ? getInitials(deal.contact_name) : getInitials(deal.title),
      company: deal.contact_company || "N/A",
      status: deal.stage,
      priority: priority,
      source: deal.contact_source || "Database",
      pipeline: "Sales Pipeline",
      stage: deal.stage.charAt(0).toUpperCase() + deal.stage.slice(1),
      assignee: deal.assigned_to_name || "Unassigned",
      tag: "Enterprise",
      score: deal.probability || 0,
      scoreLabel: deal.probability >= 70 ? "Excellent" : deal.probability >= 40 ? "Good" : "Low",
      email: deal.contact_email || "N/A",
      phone: phoneInfo.phone,
      countryCode,
      address: deal.contact_address || "N/A",
      website: deal.contact_website || "N/A",
      createdAt: formatDate(deal.created_at),
      lastContacted: formatDate(deal.updated_at),
      nextFollowUp: deal.close_date ? formatDate(deal.close_date) : "N/A",
      engagement: "Medium",
      activity: "Medium",
      estClose: deal.close_date ? formatDate(deal.close_date) : "N/A",
      probability: deal.probability || 0,
      tags: dealTags.map((t) => ({ id: t.id, name: t.name, color: t.color })),
      products: dealProducts.map((p) => ({ id: p.id, name: p.product_name, icon: "ti-box" })),
      reminder: nextReminder
        ? { title: nextReminder.title, date: nextReminder.dueDate, description: nextReminder.description }
        : { title: "No upcoming reminder", date: "N/A", description: "N/A" },
    };
  }, [deal, priority, nextReminder, dealProducts, dealTags]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        <p className="text-muted-foreground text-sm">Loading deal details...</p>
      </div>
    );
  }

  if (error || !deal) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-red-600 mb-4">Failed to load deal details</p>
          <button
            onClick={() => router.back()}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <DealDetailPresenter
      deal={deal}
      leadInfo={leadInfo}
      tasks={tasks}
      reminders={reminders}
      notes={notes}
      timeline={timeline}
      priority={priority}
      onPriorityChange={canWriteDeals ? handlePriorityChange : undefined}
      onToggleTask={canWriteDeals ? handleToggleTask : undefined}
      onToggleReminder={canWriteDeals ? handleToggleReminder : undefined}
      onAddTask={canWriteDeals ? handleAddTask : undefined}
      onAddReminder={canWriteDeals ? handleAddReminder : undefined}
      onAddNote={canWriteDeals ? handleAddNote : undefined}
      onAddTag={canWriteDeals ? handleAddTag : undefined}
      onRemoveTag={canWriteDeals ? handleRemoveTag : undefined}
      onProductAdd={canWriteDeals ? handleAddProduct : undefined}
      onRemoveProduct={canWriteDeals ? handleRemoveProduct : undefined}

      isLoading={isLoading}
      error={error}
      teamMembers={teamMembers}
      contacts={contactsList}
      productOptions={productOptions}
      onAssigneeChange={canWriteDeals ? handleAssigneeChange : undefined}
      onStageChange={canWriteDeals ? handleStageChange : undefined}
      onSourceChange={canWriteDeals ? handleSourceChange : undefined}
      onBack={() => router.back()}
      onContactSave={canWriteDeals ? handleContactSave : undefined}
      onSaveDeal={canWriteDeals ? handleSaveDeal : undefined}
      isSavingDeal={canWriteDeals && updateDeal.isUpdating}

      isEditOpen={isEditOpen}
      setIsEditOpen={setIsEditOpen}
      formTitle={formTitle}
      onFormTitleChange={setFormTitle}
      formAmount={formAmount}
      onFormAmountChange={setFormAmount}
      formCurrency={formCurrency}
      onFormCurrencyChange={setFormCurrency}
      formProbability={formProbability}
      onFormProbabilityChange={setFormProbability}
      formCloseDate={formCloseDate}
      onFormCloseDateChange={setFormCloseDate}
      formContact={formContact}
      onFormContactChange={setFormContact}
      formAssignedTo={formAssignedTo}
      onFormAssignedToChange={setFormAssignedTo}
      formNotes={formNotes}
      onFormNotesChange={setFormNotes}
      formStage={formStage}
      onFormStageChange={setFormStage}
      formLostReason={formLostReason}
      onFormLostReasonChange={setFormLostReason}
      formProducts={formProducts}
      onFormProductsChange={setFormProducts}
      initFormForEdit={initFormForEdit}
    />
  );
}

