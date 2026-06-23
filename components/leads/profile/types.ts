// ─── Core domain types ────────────────────────────────────────────────────────

export type Priority = 'Cold' | 'Warm' | 'Hot';
export type ActiveTab = 'Overview' | 'Notes' | 'Reminders' | 'Tasks' | 'Activity Log';

export interface Task {
  id:   string;    // UUID — needed to call markTaskDone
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
  id?:            string;
  assignedToId?:  string | null;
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
  countryCode:   string;
  address:       string;
  createdAt:     string;
  lastContacted: string;
  nextFollowUp:  string;
  engagement:    string;
  activity:      string;
  estClose:      string;
  probability:   number;
  tags:          { id: string; name: string; color: string }[];
  products:      { id: string; product_id: string; name: string; icon: string }[];
  reminder: {
    title:       string;
    date:        string;
    description: string;
  };
}

// ─── Form data types ─────────────────────────────────────────────────────────

export interface TaskFormData {
  name: string;
  due: string;
  description?: string;
  priority?: string;
  assigned_to?: string;
}

export interface PipelineFormData {
  pipeline: string;
  stage: string;
}

export interface ReminderFormData {
  title: string;
  date: string;
  description: string;
  assigned_to?: string;
}

export interface ContactFormData {
  email: string;
  phone: string;
  countryCode: string;
  company: string;
  website: string;
  source: string;
}

export interface ProductFormData {
  name: string;
  price: string;
  notes: string;
  product_id?: string; // Product ID when selecting from existing products
}

// ─── Local UI types ───────────────────────────────────────────────────────────

export interface NoteItem {
  id: number;
  author: string;
  authorInitials: string;
  content: string;
  timestamp: string;
}

export interface ReminderItem {
  id: string;     // UUID from API
  title: string;
  description: string;
  dueDate: string;
  dueTime: string;
  status: "pending" | "done" | "overdue";
}

// ─── Presenter props ──────────────────────────────────────────────────────────

export interface ProfileSectionPresenterProps {
  lead: LeadInfo;
  tabs: ActiveTab[];
  activeTab: ActiveTab;
  priority: Priority;
  tasks: Task[];
  timeline: TimelineGroup[];
  reminders: ReminderItem[];
  notes: NoteItem[];
  teamMembers?: { id: string; name: string }[];
  onTabChange: (tab: ActiveTab) => void;
  onPriorityChange?: (priority: Priority) => void;
  onStageChange?: (stage: string) => void;
  onSourceChange?: (source: string) => void;
  onAssigneeChange?: (assigneeId: string | null) => void;
  onToggleTask?: (taskId: string) => void;
  onToggleReminder?: (reminderId: string) => void;
  onAddNote?: (content: string) => void;
  onBack?: () => void;
  onDelete?: () => void;
  onContactSave?: (data: ContactFormData) => void;
  onProductAdd?: (data: ProductFormData) => void;
  onAddTag?: (tagId: string, tagName: string) => void;
  onRemoveTag?: (tagId: string) => void;
  onRemoveProduct?: (productId: string) => void;
  onAddTask?: (task: TaskFormData) => void;
  onChangePipeline?: (data: PipelineFormData) => void;
  onQuickAction?: (label: string) => void;
  onEditReminder?: (reminder: ReminderFormData) => void;
  onMarkReminderComplete?: () => void;
}
