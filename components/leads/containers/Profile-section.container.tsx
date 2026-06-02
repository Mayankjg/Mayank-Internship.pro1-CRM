'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ProfileSectionPresenter } from '../presenters/Profile-section.presenter';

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

// ─── Static Data ─────────────────────────────────────────────────────────────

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

const LEAD_INFO: LeadInfo = {
  name: 'Rahul Sharma',
  initials: 'RS',
  company: 'TechNova Solutions',
  status: 'New',
  priority: 'Warm',
  source: 'Facebook Ads',
  pipeline: 'Sales Pipeline',
  stage: 'First Contact',
  assignee: 'Rahul Arya',
  tag: 'Enterprise',
  score: 72,
  scoreLabel: 'Good',
  email: 'rahul.sharma@example.com',
  phone: '+91 98765 43210',
  website: 'www.technova.com',
  createdAt: '01 Jun 2026',
  lastContacted: '01 Jun 2026',
  nextFollowUp: '03 Jun, 11 AM',
  engagement: 'High',
  activity: 'Medium',
  estClose: '15 Jun 2026',
  probability: 40,
  tags: ['Facebook Ads', 'Hot Lead', 'Enterprise'],
  products: [
    { name: 'CRM Pro License', icon: 'ti-box' },
    { name: 'Marketing Automation', icon: 'ti-speakerphone' },
  ],
  reminder: {
    title: 'Call Rahul Sharma',
    date: '03 Jun 2026 - 11:00 AM',
    description: 'Discuss demo and pricing',
  },
};

export type ActiveTab = 'Overview' | 'Notes' | 'Reminders' | 'Tasks' | 'Activity Log';

const TABS: ActiveTab[] = ['Overview', 'Notes', 'Reminders', 'Tasks', 'Activity Log'];

// ─── Container ───────────────────────────────────────────────────────────────

export function ProfileSectionContainer() {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<ActiveTab>('Overview');
  const [priority, setPriority] = useState<Priority>(LEAD_INFO.priority);
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);

  const toggleTask = (index: number) => {
    setTasks((prev) =>
      prev.map((task, i) => (i === index ? { ...task, done: !task.done } : task)),
    );
  };

  return (
    <ProfileSectionPresenter
      lead={LEAD_INFO}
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