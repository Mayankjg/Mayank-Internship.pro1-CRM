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
  due: string;
  done: boolean;
}

export interface TimelineEvent {
  iconBg: string;
  iconColor: string;
  icon: string;
  title: string;
  sub: string;
  time: string;
}

export interface TimelineGroup {
  date: string;
  events: TimelineEvent[];
}

export interface LeadInfo {
  name: string;
  initials: string;
  company: string;
  status: string;
  priority: Priority;
  source: string;
  pipeline: string;
  stage: string;
  assignee: string;
  tag: string;
  score: number;
  scoreLabel: string;
  email: string;
  phone: string;
  website: string;
  createdAt: string;
  lastContacted: string;
  nextFollowUp: string;
  engagement: string;
  activity: string;
  estClose: string;
  probability: number;
  tags: string[];
  products: { name: string; icon: string }[];
  reminder: {
    title: string;
    date: string;
    description: string;
  };
}

// ─── Static Data (Temporary - will be replaced with API data) ────────────────

const INITIAL_TASKS: Task[] = [
  { name: 'Send Proposal', due: '05 Jun 2026', done: false },
  { name: 'Schedule Demo', due: '06 Jun 2026', done: false },
  { name: 'Follow-up Call', due: '10 Jun 2026', done: false },
];

const TIMELINE: TimelineGroup[] = [
  {
    date: 'Today - 01 Jun 2026',
    events: [
      {
        iconBg: '#ECFDF5',
        iconColor: '#10B981',
        icon: 'ti-pencil',
        title: 'Note added by Rahul Arya',
        sub: 'Interested in annual pricing. Meeting scheduled for Friday.',
        time: '10:30 AM',
      },
      {
        iconBg: '#FFFBEB',
        iconColor: '#F59E0B',
        icon: 'ti-bell',
        title: 'Follow-up reminder created',
        sub: 'Call Rahul Sharma on 03 Jun 2026 at 11:00 AM',
        time: '10:20 AM',
      },
      {
        iconBg: '#EFF6FF',
        iconColor: '#3B82F6',
        icon: 'ti-arrow-right',
        title: 'Lead assigned to Rahul Arya',
        sub: 'Lead assigned by Admin',
        time: '10:15 AM',
      },
    ],
  },
  {
    date: 'Yesterday - 31 May 2026',
    events: [
      {
        iconBg: '#EEF1FE',
        iconColor: '#4F6EF7',
        icon: 'ti-plus',
        title: 'Lead created',
        sub: 'Lead created by Admin via Facebook Ads',
        time: '4:20 PM',
      },
    ],
  },
];

export type ActiveTab = 'Overview' | 'Notes' | 'Reminders' | 'Tasks' | 'Activity Log';

const TABS: ActiveTab[] = ['Overview', 'Notes', 'Reminders', 'Tasks', 'Activity Log'];

// Helper function to get initials from name
const getInitials = (name: string | null): string => {
  if (!name) return '?';
  const parts = name.trim().split(' ');
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
};

// Helper function to format date
const formatDate = (dateString: string | null): string => {
  if (!dateString) return 'N/A';
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return 'N/A';
  }
};

// Helper function to get priority from meta or default
const getPriorityFromMeta = (meta: Record<string, unknown> | null): Priority => {
  if (meta && meta.priority) {
    const priority = String(meta.priority).toLowerCase();
    if (priority === 'hot') return 'Hot';
    if (priority === 'warm') return 'Warm';
    if (priority === 'cold') return 'Cold';
  }
  return 'Warm'; // Default
};

// Helper function to calculate score label
const getScoreLabel = (score: number | null): string => {
  if (!score) return 'Low';
  if (score >= 80) return 'Excellent';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Average';
  return 'Low';
};

// ─── Container ───────────────────────────────────────────────────────────────

export function ProfileSectionContainer() {
  const router = useRouter();
  const params = useParams();
  const leadId = params.id as string;
  
  // Get organization ID from store
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId = activeOrg?.id || '';
  
  // Fetch lead data from API
  const { data: lead, isLoading, error } = useLead(orgId, leadId);

  const [activeTab, setActiveTab] = useState<ActiveTab>('Overview');
  const [priority, setPriority] = useState<Priority>('Warm');
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);

  const toggleTask = (index: number) => {
    setTasks((prev) =>
      prev.map((task, i) => (i === index ? { ...task, done: !task.done } : task)),
    );
  };

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading lead details...</p>
        </div>
      </div>
    );
  }

  // Show error state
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

  // Transform API data to LeadInfo format
  const leadInfo: LeadInfo = {
    name: lead.contact_name || 'Unknown',
    initials: getInitials(lead.contact_name),
    company: lead.contact_company || 'N/A',
    status: lead.status.charAt(0).toUpperCase() + lead.status.slice(1),
    priority: getPriorityFromMeta(lead.meta),
    source: lead.source || 'Unknown',
    pipeline: 'Sales Pipeline', // TODO: Add pipeline field to API
    stage: lead.status.charAt(0).toUpperCase() + lead.status.slice(1),
    assignee: lead.assigned_to_name || 'Unassigned',
    tag: lead.meta && lead.meta.industry ? String(lead.meta.industry) : 'General',
    score: lead.score || 0,
    scoreLabel: getScoreLabel(lead.score),
    email: lead.contact_email || 'N/A',
    phone: 'N/A', // TODO: Add phone to contact API response
    website: 'N/A', // TODO: Add website to contact API response
    createdAt: 'N/A', // TODO: Add created_at to UILead type
    lastContacted: 'N/A', // TODO: Add updated_at to UILead type
    nextFollowUp: 'N/A', // TODO: Add follow-up field to API
    engagement: 'Medium', // TODO: Calculate from activity
    activity: 'Medium', // TODO: Calculate from activity
    estClose: lead.expected_close ? formatDate(lead.expected_close) : 'N/A',
    probability: 40, // TODO: Add probability field to API
    tags: lead.meta && lead.meta.tags ? (lead.meta.tags as string[]) : [],
    products: [], // TODO: Add products array from API
    reminder: {
      title: 'No upcoming reminder',
      date: 'N/A',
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
      onEdit={() => console.log('Edit clicked')}
      onDelete={() => console.log('Delete clicked')}
    />
  );
}