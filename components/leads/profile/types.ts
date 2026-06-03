// ─── Re-export container types for convenience ───────────────────────────────
export type {
  ActiveTab,
  LeadInfo,
  Priority,
  Task,
  TimelineGroup,
} from "@/components/leads/containers/Profile-section.container";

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
  company: string;
  website: string;
  source: string;
}

export interface ProductFormData {
  name: string;
  price: string;
  notes: string;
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
  id: number;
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
  onPriorityChange: (priority: Priority) => void;
  onToggleTask: (index: number) => void;
  onAddNote: (content: string) => void;
  onBack?: () => void;
  onDelete?: () => void;
  onContactSave?: (data: ContactFormData) => void;
  onProductAdd?: (data: ProductFormData) => void;
  onAddTag?: (tag: string) => void;
  onAddTask?: (task: TaskFormData) => void;
  onChangePipeline?: (data: PipelineFormData) => void;
  onQuickAction?: (label: string) => void;
  onEditReminder?: (reminder: ReminderFormData) => void;
  onMarkReminderComplete?: () => void;
}
