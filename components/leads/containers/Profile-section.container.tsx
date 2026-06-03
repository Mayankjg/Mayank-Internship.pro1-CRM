'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ProfileSectionPresenter } from '../presenters/Profile-section.presenter';
import { useLead } from '@/hooks/use-lead';
import { useOrgStore } from '@/stores/org-store';

// ─── Types ───────────────────────────────────────────────────────────────────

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

// ─── Static Data (Temporary - will be replaced with API data) ────────────────

const INITIAL_TASKS: Task[] = [
  { name: 'Send Proposal',   due: '05 Jun 2026', done: false },
  { name: 'Schedule Demo',   due: '06 Jun 2026', done: false },
  { name: 'Follow-up Call',  due: '10 Jun 2026', done: false },
];

const TIMELINE: TimelineGroup[] = [
  {
    date: 'Today - 01 Jun 2026',
    events: [
      {
        iconBg:    '#ECFDF5',
        iconColor: '#10B981',
        icon:      'ti-pencil',
        title:     'Note added by Rahul Arya',
        sub:       'Interested in annual pricing. Meeting scheduled for Friday.',
        time:      '10:30 AM',
      },
      {
        iconBg:    '#FFFBEB',
        iconColor: '#F59E0B',
        icon:      'ti-bell',
        title:     'Follow-up reminder created',
        sub:       'Call Rahul Sharma on 03 Jun 2026 at 11:00 AM',
        time:      '10:20 AM',
      },
      {
        iconBg:    '#EFF6FF',
        iconColor: '#3B82F6',
        icon:      'ti-arrow-right',
        title:     'Lead assigned to Rahul Arya',
        sub:       'Lead assigned by Admin',
        time:      '10:15 AM',
      },
    ],
  },
  {
    date: 'Yesterday - 31 May 2026',
    events: [
      {
        iconBg:    '#EEF1FE',
        iconColor: '#4F6EF7',
        icon:      'ti-plus',
        title:     'Lead created',
        sub:       'Lead created by Admin via Facebook Ads',
        time:      '4:20 PM',
      },
    ],
  },
];

export type ActiveTab = 'Overview' | 'Notes' | 'Reminders' | 'Tasks' | 'Activity Log';

const TABS: ActiveTab[] = ['Overview', 'Notes', 'Reminders', 'Tasks', 'Activity Log'];

// ─── Helpers ─────────────────────────────────────────────────────────────────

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

/** Map server priority string → UI Priority type */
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

// ─── Container ───────────────────────────────────────────────────────────────

export function ProfileSectionContainer() {
  const router  = useRouter();
  const params  = useParams();
  const leadId  = params.id as string;

  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId     = activeOrg?.id || '';

  // UILeadDetail — includes products, tags, activities, activity_pagination
  const { data: lead, isLoading, error } = useLead(orgId, leadId);

  const [activeTab, setActiveTab] = useState<ActiveTab>('Overview');
  const [priority, setPriority]   = useState<Priority>('Warm');
  const [tasks, setTasks]         = useState<Task[]>(INITIAL_TASKS);

  const toggleTask = (index: number) => {
    setTasks((prev) =>
      prev.map((task, i) => (i === index ? { ...task, done: !task.done } : task))
    );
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

  // Transform UILeadDetail → LeadInfo
  const leadInfo: LeadInfo = {
    name:     lead.contact_name  || 'Unknown',
    initials: getInitials(lead.contact_name),
    company:  lead.contact_company || 'N/A',
    status:   lead.status.charAt(0).toUpperCase() + lead.status.slice(1),

    // priority is now a direct API field — no longer derived from meta
    priority: toPriority(lead.priority),

    source:   lead.source || 'Unknown',
    pipeline: 'Sales Pipeline',   // TODO: add pipeline field to API
    stage:    lead.status.charAt(0).toUpperCase() + lead.status.slice(1),
    assignee: lead.assigned_to_name || 'Unassigned',
    tag:      lead.meta?.industry ? String(lead.meta.industry) : 'General',

    score:      lead.score || 0,
    scoreLabel: getScoreLabel(lead.score),

    email:   lead.contact_email || 'N/A',
    phone:   'N/A',    // TODO: add phone to contact in API response
    website: 'N/A',    // TODO: add website to contact in API response

    // created_at and updated_at now available on UILead
    createdAt:     formatDate(lead.created_at),
    lastContacted: formatDate(lead.updated_at),

    nextFollowUp: 'N/A',      // TODO: add follow-up field to API
    engagement:   'Medium',   // TODO: calculate from activities
    activity:     'Medium',   // TODO: calculate from activities

    estClose:    lead.expected_close ? formatDate(lead.expected_close) : 'N/A',
    probability: 40,           // TODO: add probability field to API

    // tags from UILeadDetail — currently [] but typed for when populated
    tags: lead.tags
      .map((t) => (typeof t.name === 'string' ? t.name : null))
      .filter((n): n is string => n !== null),

    // products from UILeadDetail — full product shape
    products: lead.products.map((p) => ({
      name: p.product_name,
      icon: 'ti-box',
    })),

    reminder: {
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
      timeline={TIMELINE}
      onTabChange={setActiveTab}
      onPriorityChange={setPriority}
      onToggleTask={toggleTask}
      onBack={() => router.back()}
      onDelete={() => console.log('Delete clicked')}
      onContactSave={(data) => console.log('Contact saved:', data)}
      onProductAdd={(data) => console.log('Product added:', data)}
      onAddTag={(tag) => console.log('Add Tag:', tag)}
      onAddTask={(task) => console.log('Add Task:', task)}
      onChangePipeline={(data) => console.log('Change Pipeline:', data)}
      onQuickAction={(label) => console.log('Quick action:', label)}
      onEditReminder={(data) => console.log('Edit Reminder:', data)}
      onMarkReminderComplete={() => console.log('Mark Reminder Complete clicked')}
    />
  );
}