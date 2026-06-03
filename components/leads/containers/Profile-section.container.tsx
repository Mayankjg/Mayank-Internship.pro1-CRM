'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ProfileSectionPresenter } from '../presenters/Profile-section.presenter';
import { useLead, useCreateLeadTask, useCreateLeadReminder, useCreateLeadNote } from '@/hooks/use-lead';
import { useMembers } from '@/hooks/use-member';
import { useOrgStore } from '@/stores/org-store';
import type { TaskFormData, ReminderFormData } from '../profile/types';

export type Priority = 'Cold' | 'Warm' | 'Hot';

export interface Task {
  name: string;
  due:  string;
  done: boolean;
}

export interface TimelineEvent {
  iconBg:    string;
  iconColor: string;
  icon:      string;
  title:     string;
  sub:       string;
  time:      string;
}

export interface TimelineGroup {
  date:   string;
  events: TimelineEvent[];
}

export interface LeadInfo {
  name:          string;
  initials:      string;
  company:       string;
  status:        string;
  priority:      Priority;
  source:        string;
  pipeline:      string;
  stage:         string;
  assignee:      string;
  tag:           string;
  score:         number;
  scoreLabel:    string;
  email:         string;
  phone:         string;
  website:       string;
  createdAt:     string;
  lastContacted: string;
  nextFollowUp:  string;
  engagement:    string;
  activity:      string;
  estClose:      string;
  probability:   number;
  tags:          string[];
  products:      { name: string; icon: string }[];
  reminder: {
    title:       string;
    date:        string;
    description: string;
  };
}

export type ActiveTab = 'Overview' | 'Notes' | 'Reminders' | 'Tasks' | 'Activity Log';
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

// ─── Container ────────────────────────────────────────────────────────────────

export function ProfileSectionContainer() {
  const router  = useRouter();
  const params  = useParams();
  const leadId  = params.id as string;

  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId     = activeOrg?.id || '';

  // UILeadDetail — notes[], reminders[], tasks[], activities[]
  const { data: lead, isLoading, error } = useLead(orgId, leadId);
  const createTask = useCreateLeadTask(orgId, leadId);
  const createReminder = useCreateLeadReminder(orgId, leadId);
  const createNote = useCreateLeadNote(orgId, leadId);
  
  // Fetch team members for assignment dropdown
  const { data: membersData } = useMembers(orgId);
  const teamMembers = (membersData?.members || []).map((m) => ({
    id: m.user.id,
    name: m.user.name,
  }));

  const [activeTab, setActiveTab] = useState<ActiveTab>('Overview');
  const [priority, setPriority]   = useState<Priority>('Warm');

  const toggleTask = (index: number) => {
    // TODO: Call API to update task status
    if (!lead) return;
    console.log('Toggle task:', lead.tasks[index]);
  };

  const handleAddTask = async (taskData: TaskFormData) => {
    try {
      await createTask.mutateAsync({
        title: taskData.name.trim(),
        description: taskData.description?.trim() || undefined,
        due_at: taskData.due ? new Date(taskData.due).toISOString() : undefined,
        priority: taskData.priority || undefined,
        assigned_to: taskData.assigned_to || undefined,
      });
    } catch (error) {
      console.error('Failed to create task:', error);
    }
  };

  const handleAddReminder = async (reminderData: ReminderFormData) => {
    try {
      await createReminder.mutateAsync({
        title: reminderData.title.trim(),
        description: reminderData.description?.trim() || undefined,
        remind_at: reminderData.date ? new Date(reminderData.date).toISOString() : new Date().toISOString(),
        assigned_to: reminderData.assigned_to || undefined,
      });
    } catch (error) {
      console.error('Failed to create reminder:', error);
    }
  };

  const handleAddNote = async (content: string) => {
    if (!content.trim()) return;
    try {
      await createNote.mutateAsync({
        content: content.trim(),
      });
    } catch (error) {
      console.error('Failed to create note:', error);
    }
  };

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

  // Use real tasks from API instead of mock data
  const tasks: Task[] = lead.tasks.map((task) => ({
    name: task.title,
    due:  formatDate(task.due_at),
    done: task.status === 'completed',
  }));

  // Convert real reminders from API
  const reminders = lead.reminders.map((reminder) => {
    const remindAtDate = new Date(reminder.remind_at);
    const status = reminder.status === 'completed' ? 'done' : 'pending';
    
    return {
      id: parseInt(reminder.id.substring(0, 8), 16), // Convert UUID to number for component
      title: reminder.title,
      description: reminder.description || 'No description',
      dueDate: remindAtDate.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      dueTime: remindAtDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
      status: status as 'pending' | 'done' | 'overdue',
    };
  });

  // Convert real notes from API
  const notes = lead.notes.map((note) => {
    const createdAt = new Date(note.created_at);
    const now = new Date();
    const diffMs = now.getTime() - createdAt.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    let timestamp = '';
    if (diffMins < 1) timestamp = 'Just now';
    else if (diffMins < 60) timestamp = `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
    else if (diffHours < 24) timestamp = `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    else if (diffDays < 7) timestamp = `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    else timestamp = createdAt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    
    return {
      id: parseInt(note.id.substring(0, 8), 16),
      author: note.created_by_name,
      authorInitials: getInitials(note.created_by_name),
      content: note.content,
      timestamp: timestamp,
    };
  });

  // Convert real activities to timeline format
  const timeline: TimelineGroup[] = (() => {
    const groupedByDate: Record<string, TimelineEvent[]> = {};
    
    lead.activities.forEach((activity) => {
      const activityDate = new Date(activity.created_at);
      const dateKey = activityDate.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
      
      // Map activity action to icon and colors
      const getActivityStyle = (action: string) => {
        const lowerAction = action.toLowerCase();
        if (lowerAction.includes('note') || lowerAction.includes('created')) {
          return { iconBg: '#ECFDF5', iconColor: '#10B981', icon: 'ti-pencil' };
        }
        if (lowerAction.includes('reminder') || lowerAction.includes('follow')) {
          return { iconBg: '#FFFBEB', iconColor: '#F59E0B', icon: 'ti-bell' };
        }
        if (lowerAction.includes('assign')) {
          return { iconBg: '#EFF6FF', iconColor: '#3B82F6', icon: 'ti-arrow-right' };
        }
        if (lowerAction.includes('status') || lowerAction.includes('stage')) {
          return { iconBg: '#F3E8FF', iconColor: '#A855F7', icon: 'ti-refresh' };
        }
        return { iconBg: '#EEF1FE', iconColor: '#4F6EF7', icon: 'ti-plus' };
      };
      
      const style = getActivityStyle(activity.action);
      const timeStr = activityDate.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
      
      const event: TimelineEvent = {
        ...style,
        title: activity.action,
        sub: activity.description,
        time: timeStr,
      };
      
      if (!groupedByDate[dateKey]) {
        groupedByDate[dateKey] = [];
      }
      groupedByDate[dateKey].push(event);
    });
    
    // Convert to array and sort by date (newest first)
    return Object.entries(groupedByDate)
      .map(([date, events]) => ({ date, events }))
      .sort((a, b) => {
        const dateA = new Date(a.date);
        const dateB = new Date(b.date);
        return dateB.getTime() - dateA.getTime();
      });
  })();

  // First upcoming pending reminder — now from real API data
  const nextReminder = lead.reminders.find((r) => r.status === 'pending') ?? null;

  const leadInfo: LeadInfo = {
    name:     lead.contact_name  || 'Unknown',
    initials: getInitials(lead.contact_name),
    company:  lead.contact_company || 'N/A',
    status:   lead.status.charAt(0).toUpperCase() + lead.status.slice(1),
    priority: toPriority(lead.priority),
    source:   lead.source || 'Unknown',
    pipeline: 'Sales Pipeline',   // TODO: add pipeline field to API
    stage:    lead.status.charAt(0).toUpperCase() + lead.status.slice(1),
    assignee: lead.assigned_to_name || 'Unassigned',
    tag:      lead.meta?.industry ? String(lead.meta.industry) : 'General',

    score:      lead.score || 0,
    scoreLabel: getScoreLabel(lead.score),

    // contact_phone and contact_website now available directly
    email:   lead.contact_email   || 'N/A',
    phone:   lead.contact_phone   || 'N/A',
    website: lead.contact_website || 'N/A',

    createdAt:     formatDate(lead.created_at),
    lastContacted: formatDate(lead.updated_at),

    nextFollowUp: nextReminder
      ? formatDate(nextReminder.remind_at)
      : 'N/A',

    engagement: 'Medium',   // TODO: calculate from activities
    activity:   'Medium',   // TODO: calculate from activities

    estClose:    lead.expected_close ? formatDate(lead.expected_close) : 'N/A',
    probability: 40,         // TODO: add probability field to API

    // tags from UILeadDetail — currently [] but typed for when populated
    tags: lead.tags
      .map((t) => (typeof t.name === 'string' ? t.name : null))
      .filter((n): n is string => n !== null),

    // products from UILeadDetail — full product shape
    products: lead.products.map((p) => ({
      name: p.product_name,
      icon: 'ti-box',
    })),

    // reminder from real API data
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
      priority={priority}
      tasks={tasks}
      timeline={timeline}
      reminders={reminders}
      notes={notes}
      teamMembers={teamMembers}
      onTabChange={setActiveTab}
      onPriorityChange={setPriority}
      onToggleTask={toggleTask}
      onAddNote={handleAddNote}
      onBack={() => router.back()}
      onDelete={() => console.log('Delete clicked')}
      onContactSave={(data) => console.log('Contact saved:', data)}
      onProductAdd={(data) => console.log('Product added:', data)}
      onAddTag={(tag) => console.log('Add Tag:', tag)}
      onAddTask={handleAddTask}
      onChangePipeline={(data) => console.log('Change Pipeline:', data)}
      onQuickAction={(label) => console.log('Quick action:', label)}
      onEditReminder={handleAddReminder}
      onMarkReminderComplete={() => console.log('Mark Reminder Complete clicked')}
    />
  );
}