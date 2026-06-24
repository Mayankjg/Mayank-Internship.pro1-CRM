'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ProfileSectionPresenter } from '../presenters/Profile-section.presenter';
import {
  useLead,
  useLeadActivities,
  useLeadNotes,
  useLeadReminders,
  useLeadTasks,
  useLeadProducts,
  useLeadTags,
  useUpdateLead,
  useTransferLead,
  useCreateLeadTask,
  useCreateLeadReminder,
  useCreateLeadNote,
  useAttachLeadProduct,
  useAttachLeadTag,
  useRemoveLeadProduct,
  useRemoveLeadTag,
  useUpdateLeadStatus,
  leadKeys,
} from '@/hooks/use-lead';
import { useUpdateContact } from '@/hooks/use-contact';
import { useMarkTaskDone, useReopenTask } from '@/hooks/use-task';
import { useMarkReminderDone, useReopenReminder } from '@/hooks/use-reminder';
import { useMembers } from '@/hooks/use-member';
import { useOrgStore } from '@/stores/org-store';
import { useCurrentPermissions } from '@/hooks/use-current-permissions';
import { parsePhoneNumber } from '@/lib/utils/phone';
import type { LeadStatus } from '@/types/lead';
import type { UILeadActivity, UILeadContact, UILeadDetail } from '@/types/lead';
import { notificationService } from "@/services/notification-service";
import type {
  TaskFormData,
  ReminderFormData,
  Priority,
  Task,
  TimelineEvent,
  TimelineGroup,
  LeadInfo,
  ActiveTab,
} from '../profile/types';

const TABS: ActiveTab[] = ['Overview', 'Notes', 'Reminders', 'Tasks', 'Activity Log'];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getInitials = (name: string | null): string => {
  if (!name) return '?';
  const parts = name.trim().split(' ');
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
};

const formatDate = (dateString: string | null): string => {
  if (!dateString) return 'N/A';
  try {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric',
    });
  } catch {
    return 'N/A';
  }
};

const toPriority = (priority: string | null): Priority => {
  if (!priority) return 'Warm';
  const p = priority.toLowerCase();
  if (p === 'hot')  return 'Hot';
  if (p === 'cold') return 'Cold';
  return 'Warm';
};

const getScoreLabel = (score: number | null): string => {
  if (!score)      return 'Low';
  if (score >= 80) return 'Excellent';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Average';
  return 'Low';
};

const getMetaString = (meta: Record<string, unknown> | null, ...keys: string[]): string | null => {
  if (!meta) return null;

  for (const key of keys) {
    const value = meta[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }

  return null;
};

const normalizeDialCode = (value: string | null): string | null => {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  return trimmed.startsWith('+') ? trimmed : `+${trimmed}`;
};

const formatContactAddress = (
  contact: UILeadContact | null,
  meta: Record<string, unknown> | null,
): string => {
  if (contact?.address?.trim()) return contact.address.trim();

  const parts = [
    contact?.address_line1,
    contact?.address_line2,
    contact?.city,
    contact?.state,
    contact?.postal_code,
    contact?.country,
  ].filter((part): part is string => Boolean(part?.trim()));

  if (parts.length > 0) return parts.join(', ');

  return (
    getMetaString(contact?.meta ?? null, 'address', 'contact_address', 'address_line1') ||
    getMetaString(meta, 'address', 'contact_address', 'address_line1') ||
    'N/A'
  );
};

const splitPhoneNumber = (phone: string | null): { phone: string; countryCode: string | null } => {
  if (!phone?.trim()) return { phone: 'N/A', countryCode: null };

  const parsed = parsePhoneNumber(phone);

  return {
    phone: parsed.phoneNumber || phone.trim(),
    countryCode: parsed.dialCode,
  };
};

// ─── Container ────────────────────────────────────────────────────────────────

export function ProfileSectionContainer() {
  const router = useRouter();
  const params = useParams();
  const queryClient = useQueryClient();
  const leadId = params.id as string;

  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId     = activeOrg?.id || '';
  const { getModuleCapabilities } = useCurrentPermissions();
  const leadCapabilities = getModuleCapabilities('leads');
  const canWriteLead = leadCapabilities.write;

  const { data: leadBase, isLoading, error } = useLead(orgId, leadId);
  const { data: activityData } = useLeadActivities(orgId, leadId);
  const { data: leadNotes = [] } = useLeadNotes(orgId, leadId);
  const { data: leadReminders = [] } = useLeadReminders(orgId, leadId);
  const { data: leadTasks = [] } = useLeadTasks(orgId, leadId);
  const { data: leadProducts = [] } = useLeadProducts(orgId, leadId);
  const { data: leadTags = [] } = useLeadTags(orgId, leadId);

  const lead: UILeadDetail | null = leadBase
    ? {
        ...leadBase,
        notes: leadNotes,
        reminders: leadReminders,
        tasks: leadTasks,
        products: leadProducts,
        tags: leadTags,
        activities: activityData?.activities ?? [],
        activity_pagination: activityData?.pagination ?? leadBase.activity_pagination,
      }
    : null;
  const updateLead       = useUpdateLead(orgId);
  const transferLead     = useTransferLead(orgId);
  const updateContact    = useUpdateContact(orgId, lead?.contact_id || '');
  const createTask       = useCreateLeadTask(orgId, leadId);
  const createReminder   = useCreateLeadReminder(orgId, leadId);
  const createNote       = useCreateLeadNote(orgId, leadId);
  const markTaskDone     = useMarkTaskDone(orgId);
  const reopenTask       = useReopenTask(orgId);
  const markReminderDone = useMarkReminderDone(orgId);
  const reopenReminder   = useReopenReminder(orgId);
  const attachProduct    = useAttachLeadProduct(orgId, leadId);
  const attachTag        = useAttachLeadTag(orgId, leadId);
  const removeProduct    = useRemoveLeadProduct(orgId, leadId);
  const removeTag        = useRemoveLeadTag(orgId, leadId);
  const updateStatus     = useUpdateLeadStatus(orgId); // leadId passed per-call now

  const { data: membersData } = useMembers(orgId);
  const teamMembers = (membersData?.members || []).map((m) => ({
    id:   m.user.id,
    name: m.user.name,
  }));

  const [activeTab, setActiveTab] = useState<ActiveTab>('Overview');

  const handlePriorityChange = async (nextPriority: Priority) => {
    if (!lead) return;
    try {
      await updateLead.mutateAsync({
        id: leadId,
        payload: { priority: nextPriority.toLowerCase() },
      });
    } catch (error) {
      console.error('Failed to update lead priority:', error);
    }
  };

  const handleSourceChange = async (source: string) => {
    if (!lead) return;
    try {
      await updateLead.mutateAsync({
        id: leadId,
        payload: { source },
      });
    } catch (error) {
      console.error('Failed to update lead source:', error);
    }
  };

  const handleAssigneeChange = async (assigneeId: string | null) => {
    if (!lead) return;
    try {
      if (assigneeId) {
        await transferLead.mutateAsync({
          leadId,
          payload: { assigned_to: assigneeId },
        });
        return;
      }

      await updateLead.mutateAsync({
        id: leadId,
        payload: { assigned_to: null },
      });

      if (assigneeId) {
        const leadTitle = lead.title || "Untitled Lead"; // ✅ FIX: Fallback for empty title
        notificationService.createDummyNotification(assigneeId, leadTitle);
        const member = teamMembers.find(m => m.id === assigneeId);
        toast.success(`Lead "${leadTitle}" assigned to ${member?.name || "assignee"}.`);
      }

    } catch (error) {
      console.error('Failed to update lead assignee:', error);
    }
  };

  // -- Task toggle ───────────────────────────────────────────────────────────────

  const toggleTask = async (taskId: string) => {
    if (!lead) return;

    const task = lead.tasks.find((t) => t.id === taskId);
    if (!task) return;

    try {
      if (task.status === 'completed') {
        await reopenTask.mutateAsync({ taskId, leadId });
        return;
      }

      await markTaskDone.mutateAsync({ taskId, leadId });
    } catch (error) {
      console.error('Failed to toggle task status:', error);
    }
  };

  // ── Reminder toggle ───────────────────────────────────────────────────────────

  const handleToggleReminder = async (reminderId: string) => {
    if (!lead) return;

    const reminder = lead.reminders.find((r) => r.id === reminderId);
    if (!reminder) return;

    try {
      if (reminder.status === 'completed') {
        await reopenReminder.mutateAsync({ reminderId, leadId });
        return;
      }

      await markReminderDone.mutateAsync({ reminderId, leadId });
    } catch (error) {
      console.error('Failed to toggle reminder status:', error);
    }
  };

  // ── Add task ──────────────────────────────────────────────────────────────────

  const handleAddTask = async (taskData: TaskFormData) => {
    try {
      await createTask.mutateAsync({
        title:       taskData.name.trim(),
        description: taskData.description?.trim() || undefined,
        due_at:      taskData.due ? new Date(taskData.due).toISOString() : undefined,
        priority:    taskData.priority || undefined,
        assigned_to: taskData.assigned_to || undefined,
      });
    } catch (error) {
      console.error('Failed to create task:', error);
    }
  };

  // ── Add reminder ──────────────────────────────────────────────────────────────

  const handleAddReminder = async (reminderData: ReminderFormData) => {
    try {
      await createReminder.mutateAsync({
        title:       reminderData.title.trim(),
        description: reminderData.description?.trim() || undefined,
        remind_at:   reminderData.date
          ? new Date(reminderData.date).toISOString()
          : new Date().toISOString(),
        assigned_to: reminderData.assigned_to || undefined,
      });
    } catch (error) {
      console.error('Failed to create reminder:', error);
    }
  };

  // ── Add note ──────────────────────────────────────────────────────────────────

  const handleAddNote = async (content: string) => {
    if (!content.trim()) return;
    try {
      await createNote.mutateAsync({ content: content.trim() });
    } catch (error) {
      console.error('Failed to create note:', error);
    }
  };

  // ── Add product ───────────────────────────────────────────────────────────────

  const handleAddProduct = async (productData: {
    name:       string;
    price:      string;
    notes:      string;
    product_id?: string;
  }) => {
    if (!lead || !productData.product_id) {
      toast.error('Product ID is required');
      return;
    }

    const productExists = lead.products.some((p) => p.product_id === productData.product_id);
    if (productExists) {
      toast.info(`Product "${productData.name}" is already added`);
      return;
    }

    try {
      await attachProduct.mutateAsync({
        product_id: productData.product_id,
        quantity:   1,
      });
    } catch (error) {
      console.error('Failed to add product:', error);
    }
  };

  // ── Add tag ───────────────────────────────────────────────────────────────────

  const handleAddTag = async (tagId: string, tagName: string) => {
    if (!lead) return;

    const tagExists = lead.tags.some((t) => t.id === tagId);
    if (tagExists) {
      toast.info(`Tag "${tagName}" already exists`);
      return;
    }

    try {
      await attachTag.mutateAsync({ tag_id: tagId });
    } catch (error) {
      console.error('Failed to add tag:', error);
    }
  };

  // ── Remove tag ────────────────────────────────────────────────────────────────

  const handleRemoveTag = async (tagId: string) => {
    if (!lead) return;
    try {
      await removeTag.mutateAsync(tagId);
    } catch (error) {
      console.error('Failed to remove tag:', error);
    }
  };

  // ── Remove product ───────────────────────────────────────────────────────────

  const handleRemoveProduct = async (productId: string) => {
    if (!lead) return;
    try {
      await removeProduct.mutateAsync(productId);
    } catch (error) {
      console.error('Failed to remove product:', error);
    }
  };

  // ── Change pipeline / status ──────────────────────────────────────────────────

  const handleChangePipeline = async (data: { pipeline: string; stage: string }) => {
    if (!lead) return;
    try {
      await updateStatus.mutateAsync({
        leadId,                          // now passed per-call
        payload: { status: data.stage.toLowerCase() as LeadStatus },
      });
    } catch (error) {
      console.error('Failed to update lead status:', error);
    }
  };

  const handleContactSave = async (data: {
    email: string;
    phone: string;
    company: string;
    website: string;
    source: string;
  }) => {
    if (!lead?.contact_id) return;

    try {
      await updateContact.mutateAsync({
        email:   data.email || null,
        phone:   data.phone || null,
        company: data.company || null,
        website: data.website || null,
        source:  data.source || null,
      });
      await queryClient.invalidateQueries({ queryKey: leadKeys.detail(orgId, leadId) });
    } catch (error) {
      console.error('Failed to update contact:', error);
    }
  };

  // ── Loading / error states ────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading lead details...</p>
        </div>
      </div>
    );
  }

  if (error || !lead) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-red-600 mb-4">Failed to load lead details</p>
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

  // ── Data transformations ──────────────────────────────────────────────────────

  const tasks: Task[] = lead.tasks.map((task) => ({
    id:   task.id,
    name: task.title,
    due:  formatDate(task.due_at),
    done: task.status === 'completed',
  }));

  const reminders = lead.reminders.map((reminder) => {
    const remindAtDate = new Date(reminder.remind_at);
    return {
      id:          reminder.id,
      title:       reminder.title,
      description: reminder.description || 'No description',
      dueDate:     remindAtDate.toLocaleDateString('en-GB', {
        day: '2-digit', month: 'short', year: 'numeric',
      }),
      dueTime: remindAtDate.toLocaleTimeString('en-US', {
        hour: 'numeric', minute: '2-digit', hour12: true,
      }),
      status: (reminder.status === 'completed' ? 'done' : 'pending') as 'pending' | 'done' | 'overdue',
    };
  });

  const notes = lead.notes.map((note, index) => {
    const createdAt = new Date(note.created_at);
    const now       = new Date();
    const diffMs    = now.getTime() - createdAt.getTime();
    const diffMins  = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays  = Math.floor(diffMs / 86400000);

    let timestamp = '';
    if (diffMins < 1)        timestamp = 'Just now';
    else if (diffMins < 60)  timestamp = `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
    else if (diffHours < 24) timestamp = `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    else if (diffDays < 7)   timestamp = `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    else timestamp = createdAt.toLocaleDateString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric',
    });

    return {
      id:             index,                    // Use numeric index for UI
      author:         note.created_by_name,
      authorInitials: getInitials(note.created_by_name),
      content:        note.content,
      timestamp,
    };
  });

  // Activities → timeline groups
  const timeline: TimelineGroup[] = (() => {
    const groupedByDate: Record<string, TimelineEvent[]> = {};

    lead.activities.forEach((activity) => {
      const activityDate = new Date(activity.created_at);
      const dateKey = activityDate.toLocaleDateString('en-GB', {
        day: '2-digit', month: 'short', year: 'numeric',
      });

      const getActivityStyle = (action: string) => {
        const a = action.toLowerCase();
        if (a.includes('note') || a.includes('created'))
          return { iconBg: '#ECFDF5', iconColor: '#10B981', icon: 'ti-pencil' };
        if (a.includes('reminder') || a.includes('follow'))
          return { iconBg: '#FFFBEB', iconColor: '#F59E0B', icon: 'ti-bell' };
        if (a.includes('assign'))
          return { iconBg: '#EFF6FF', iconColor: '#3B82F6', icon: 'ti-arrow-right' };
        if (a.includes('status') || a.includes('stage'))
          return { iconBg: '#F3E8FF', iconColor: '#A855F7', icon: 'ti-refresh' };
        if (a.includes('task'))
          return { iconBg: '#DBEAFE', iconColor: '#3B82F6', icon: 'ti-checkbox' };
        return { iconBg: '#EEF1FE', iconColor: '#4F6EF7', icon: 'ti-plus' };
      };

      const getActivityTitle = (a: UILeadActivity): string => {
        const action = a.action.toLowerCase();
        if (action === 'lead.assigned') return 'Lead Assigned';
        if (action === 'lead.unassigned') return 'Lead Unassigned';
        if (action === 'lead.updated' && typeof a.metadata.reason === 'string') return 'Transfer Reason';
        if (action === 'lead.status_changed') return 'Status Changed';
        if (action === 'lead.reminder_set') return 'Reminder Set';
        if (action === 'lead.note_added') return 'Note Added';

        return a.action
          .replace(/^lead\./, '')
          .replace(/_/g, ' ')
          .replace(/\b\w/g, (char) => char.toUpperCase());
      };

      const getEnhancedDescription = (a: UILeadActivity): string => {
        const reason = a.metadata.reason;
        if (a.action.toLowerCase() === 'lead.updated' && typeof reason === 'string' && reason.trim()) {
          return 'Reason: ' + reason.trim();
        }

        const uuidPattern = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
        if (uuidPattern.test(a.description) && a.action.toLowerCase() === 'lead.assigned') {
          const toUserId = (a.metadata.assigned_to as string) || (a.metadata.to as string);
          if (toUserId) {
            const name = teamMembers.find((m) => m.id === toUserId)?.name;
            if (name) return 'Lead assigned to ' + name;
          }
        }
        return a.description;
      };

      const event: TimelineEvent = {
        ...getActivityStyle(activity.action),
        title: getActivityTitle(activity),
        sub:   getEnhancedDescription(activity),
        time:  activityDate.toLocaleTimeString('en-US', {
          hour: 'numeric', minute: '2-digit', hour12: true,
        }),
      };

      if (!groupedByDate[dateKey]) groupedByDate[dateKey] = [];
      groupedByDate[dateKey].push(event);
    });

    return Object.entries(groupedByDate)
      .map(([date, events]) => ({ date, events }))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  })();

  const nextReminder = lead.reminders.find((r) => r.status === 'pending') ?? null;
  const contact = lead.contact ?? null;
  const phoneInfo = splitPhoneNumber(lead.contact_phone);
  const countryCode =
    normalizeDialCode(contact?.country_code ?? null) ||
    normalizeDialCode(getMetaString(contact?.meta ?? null, 'country_code', 'countryCode')) ||
    normalizeDialCode(getMetaString(lead.meta, 'country_code', 'countryCode')) ||
    phoneInfo.countryCode ||
    'N/A';

  const leadInfo: LeadInfo = {
    id:       lead.id,
    assignedToId: lead.assigned_to,
    name:     lead.contact_name    || 'Unknown',
    initials: getInitials(lead.contact_name),
    company:  lead.contact_company || 'N/A',
    status:   lead.status.charAt(0).toUpperCase() + lead.status.slice(1),
    priority: toPriority(lead.priority),
    source:   lead.source || 'Unknown',
    pipeline: 'Sales Pipeline',
    stage:    lead.status.charAt(0).toUpperCase() + lead.status.slice(1),
    assignee: lead.assigned_to_name || 'Unassigned',
    tag:      getMetaString(lead.meta, 'industry') || 'General',
    score:      lead.score || 0,
    scoreLabel: getScoreLabel(lead.score),
    email:   lead.contact_email   || 'N/A',
    phone:   phoneInfo.phone,
    website: lead.contact_website || 'N/A',
    countryCode,
    address: formatContactAddress(contact, lead.meta),
    createdAt:     formatDate(lead.created_at),
    lastContacted: formatDate(lead.updated_at),
    nextFollowUp:  nextReminder ? formatDate(nextReminder.remind_at) : 'N/A',
    engagement:    'Medium',
    activity:      'Medium',
    estClose:      lead.expected_close ? formatDate(lead.expected_close) : 'N/A',
    probability:   40,
    tags:     lead.tags.map((t) => ({ id: t.id, name: t.name, color: t.color })),        // preserve id + color from API
    products: lead.products.map((p) => ({ id: p.id, product_id: p.product_id, name: p.product_name, icon: 'ti-box' })),
    reminder: nextReminder
      ? {
          title:       nextReminder.title,
          date:        formatDate(nextReminder.remind_at),
          description: nextReminder.description || 'N/A',
        }
      : {
          title:       'No upcoming reminder',
          date:        'N/A',
          description: 'N/A',
        },
  };

  return (
    <ProfileSectionPresenter
      lead={leadInfo}
      tabs={TABS}
      activeTab={activeTab}
      priority={leadInfo.priority}
      tasks={tasks}
      timeline={timeline}
      reminders={reminders}
      notes={notes}
      teamMembers={teamMembers}
      onTabChange={setActiveTab}
      onPriorityChange={canWriteLead ? handlePriorityChange : undefined}
      onStageChange={canWriteLead ? (stage) => handleChangePipeline({ pipeline: leadInfo.pipeline, stage }) : undefined}
      onSourceChange={canWriteLead ? handleSourceChange : undefined}
      onAssigneeChange={canWriteLead ? handleAssigneeChange : undefined}
      onToggleTask={canWriteLead ? toggleTask : undefined}
      onToggleReminder={canWriteLead ? handleToggleReminder : undefined}
      onAddNote={canWriteLead ? handleAddNote : undefined}
      onBack={() => router.back()}
      onDelete={() => {/* TODO: Implement delete */}}
      onContactSave={canWriteLead ? handleContactSave : undefined}
      onProductAdd={canWriteLead ? handleAddProduct : undefined}
      onAddTag={canWriteLead ? handleAddTag : undefined}
      onRemoveTag={canWriteLead ? handleRemoveTag : undefined}
      onRemoveProduct={canWriteLead ? handleRemoveProduct : undefined}
      onAddTask={canWriteLead ? handleAddTask : undefined}
      onChangePipeline={canWriteLead ? handleChangePipeline : undefined}
      onQuickAction={canWriteLead ? () => {/* TODO: Implement quick action */} : undefined}
      onEditReminder={canWriteLead ? handleAddReminder : undefined}
      onMarkReminderComplete={() => {/* TODO: Implement mark reminder complete */}}
    />
  );
}
