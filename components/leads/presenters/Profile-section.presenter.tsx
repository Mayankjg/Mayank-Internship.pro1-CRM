import type {
  ActiveTab,
  LeadInfo,
  Priority,
  Task,
  TimelineGroup,
} from '@/components/leads/containers/Profile-section.container';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

// ─── Types ───────────────────────────────────────────────────────────────────

interface ProfileSectionPresenterProps {
  lead: LeadInfo;
  tabs: ActiveTab[];
  activeTab: ActiveTab;
  priority: Priority;
  tasks: Task[];
  timeline: TimelineGroup[];
  onTabChange: (tab: ActiveTab) => void;
  onPriorityChange: (p: Priority) => void;
  onToggleTask: (index: number) => void;
  onBack?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

const QUICK_ACTIONS = [
  { icon: 'ti-tag', label: 'Add Tag' },
  { icon: 'ti-box', label: 'Add Product' },
  { icon: 'ti-pencil', label: 'Add Note' },
  { icon: 'ti-bell', label: 'Reminder' },
  { icon: 'ti-checkbox', label: 'Add Task' },
  { icon: 'ti-arrow-up', label: 'Priority' },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function CardWrapper({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('bg-card rounded-[14px] border border-border p-[13px_15px]', className)}>
      {children}
    </div>
  );
}

function CardHeader({ title, action }: { title: string; action?: string }) {
  return (
    <div className="flex justify-between items-center mb-[11px]">
      <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.07em]">
        {title}
      </span>
      {action && (
        <span className="text-[12px] text-blue-600 cursor-pointer font-medium hover:underline">
          {action}
        </span>
      )}
    </div>
  );
}

function InfoRow({
  icon,
  label,
  value,
  isLink,
}: {
  icon: string;
  label: string;
  value: string;
  isLink?: boolean;
}) {
  return (
    <div className="flex gap-2 py-[6px] border-b border-border last:border-b-0 last:pb-0 items-start text-[12px]">
      <span className="text-muted-foreground/60 w-4 shrink-0 pt-px">
        <i className={`ti ${icon}`} />
      </span>
      <span className="text-muted-foreground w-[54px] shrink-0">{label}</span>
      <span className={cn('flex-1 break-all', isLink ? 'text-blue-600' : 'text-foreground')}>
        {value}
      </span>
    </div>
  );
}

function KpiCard({ label, value, valueClass }: { label: string; value: string; valueClass?: string }) {
  return (
    <div className="bg-card border border-border rounded-[11px] p-[10px_12px]">
      <div className="text-[11px] text-muted-foreground mb-1">{label}</div>
      <div className={cn('text-[13px] font-semibold', valueClass)}>{value}</div>
    </div>
  );
}

function TabContent({
  activeTab,
  tasks,
  timeline,
  onToggleTask,
}: {
  activeTab: ActiveTab;
  tasks: Task[];
  timeline: TimelineGroup[];
  onToggleTask: (i: number) => void;
}) {
  if (activeTab === 'Overview') {
    return (
      <>
        <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.07em] mb-2">
          Lead summary
        </p>
        <div className="bg-muted rounded-[10px] px-[14px] py-[11px] text-[12px] text-muted-foreground leading-[1.7] mb-[18px]">
          Rahul Sharma from TechNova Solutions is interested in CRM and Marketing Automation
          solutions. Found us via Facebook Ads - looking for an annual plan with advanced features
          and user management.
        </div>

        <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.07em] mb-2">
          Activity timeline
        </p>
        {timeline.map((group) => (
          <div className="mb-[14px]" key={group.date}>
            <div className="text-[11px] font-semibold text-muted-foreground/60 uppercase tracking-[0.07em] mb-[9px] pl-10">
              {group.date}
            </div>
            {group.events.map((event) => (
              <div className="flex gap-[11px] mb-[10px] items-start" key={event.title}>
                <div
                  className="w-[30px] h-[30px] rounded-full flex items-center justify-center text-[13px] shrink-0 border border-border"
                  style={{ background: event.iconBg, color: event.iconColor }}
                >
                  <i className={`ti ${event.icon}`} />
                </div>
                <div className="flex-1 pt-[3px]">
                  <div className="flex items-baseline">
                    <span className="text-[13px] font-semibold text-foreground">{event.title}</span>
                    <span className="text-[11px] text-muted-foreground/60 ml-[7px]">{event.time}</span>
                  </div>
                  <div className="text-[12px] text-muted-foreground mt-[2px]">{event.sub}</div>
                </div>
              </div>
            ))}
          </div>
        ))}
      </>
    );
  }

  if (activeTab === 'Tasks') {
    return (
      <>
        {tasks.map((task, index) => (
          <div
            className="flex items-center gap-[10px] py-[9px] border-b border-border last:border-b-0 last:pb-0 cursor-pointer select-none"
            key={task.name}
            onClick={() => onToggleTask(index)}
          >
            <div
              className={cn(
                'w-[17px] h-[17px] rounded-[5px] border-2 bg-card flex items-center justify-center shrink-0 transition-all',
                task.done ? 'border-green-500 bg-green-500' : 'border-border',
              )}
            >
              {task.done && <i className="ti ti-check text-white text-[10px]" />}
            </div>
            <span className={cn('flex-1 text-[13px]', task.done ? 'text-muted-foreground/50 line-through' : 'text-foreground')}>
              {task.name}
            </span>
            <span className="text-[11px] text-muted-foreground/60">Due {task.due}</span>
          </div>
        ))}
      </>
    );
  }

  return (
    <div className="text-center py-10 text-[13px] text-muted-foreground/60">
      No {activeTab.toLowerCase()} yet.
    </div>
  );
}

// ─── Presenter ────────────────────────────────────────────────────────────────

export function ProfileSectionPresenter({
  lead,
  tabs,
  activeTab,
  priority,
  tasks,
  timeline,
  onTabChange,
  onPriorityChange,
  onToggleTask,
  onBack,
  onEdit,
  onDelete,
}: ProfileSectionPresenterProps) {
  return (
    <div>
      {/* ── Scrollable content ── */}
      <div className="flex-1 overflow-auto p-1">

        {/* ── Hero ── */}<div className="bg-card rounded-[16px] border border-border p-[18px_22px] mb-4 flex items-start gap-4 flex-wrap">
        
          <div className="w-[54px] h-[54px] rounded-full bg-blue-50 flex items-center justify-center font-semibold text-[17px] text-blue-600 shrink-0">
            {lead.initials}
          </div>

          <div className="flex-1 min-w-[200px]">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[21px] font-semibold text-foreground">{lead.name}</span>
              <Badge variant="emerald">{lead.status}</Badge>
              <Badge variant="amber">{lead.priority}</Badge>
            </div>
            <div className="text-[13px] text-muted-foreground mt-[3px]">{lead.company}</div>
            <div className="flex flex-wrap gap-[6px] mt-[10px] items-center">
              <Badge variant="gray">
                <i className="ti ti-git-branch text-[11px]" /> {lead.pipeline}
              </Badge>
              <Badge variant="gray">
                <i className="ti ti-circle-dot text-[11px]" /> {lead.stage}
              </Badge>
              <Badge variant="blue">
                <i className="ti ti-brand-facebook text-[11px]" /> {lead.source}
              </Badge>
              <Badge variant="gray">
                <i className="ti ti-arrow-right text-[11px]" /> {lead.assignee}
              </Badge>
              <Badge variant="outline">{lead.tag}</Badge>
            </div>
          </div>

          <div className="text-center bg-muted rounded-[12px] p-[12px_18px] border border-border shrink-0">
            <div className="text-[28px] font-semibold text-foreground leading-none">{lead.score}</div>
            <div className="text-[11px] text-muted-foreground mt-[2px]">Lead score</div>
            <Badge variant="active" className="mt-[6px]">{lead.scoreLabel}</Badge>
            <div className="w-[78px] h-[4px] bg-border rounded-full mt-2 mx-auto overflow-hidden">
              <div className="h-full bg-green-500 rounded-full" style={{ width: `${lead.score}%` }} />
            </div>
          </div>
        </div>

        {/* ── 3-col grid ── */}
        <div className="grid gap-3" style={{ gridTemplateColumns: '23% 1fr 23%' }}>

          {/* ── Left col ── */}
          <div className="flex flex-col gap-3">

            <CardWrapper>
              <CardHeader title="Contact info" action="Edit" />
              <InfoRow icon="ti-mail" label="Email" value={lead.email} isLink />
              <InfoRow icon="ti-phone" label="Phone" value={lead.phone} isLink />
              <InfoRow icon="ti-building" label="Company" value={lead.company} />
              <InfoRow icon="ti-world" label="Website" value={lead.website} isLink />
              <InfoRow icon="ti-brand-facebook" label="Source" value={lead.source} />
              <InfoRow icon="ti-calendar" label="Created" value={lead.createdAt} />
            </CardWrapper>

            <CardWrapper>
              <CardHeader title="Products" action="+ Add" />
              {lead.products.map((prod) => (
                <div className="flex items-center gap-[9px] py-2 border-b border-border last:border-b-0 last:pb-0" key={prod.name}>
                  <div className="w-[27px] h-[27px] rounded-[7px] bg-blue-50 flex items-center justify-center text-blue-600">
                    <i className={`ti ${prod.icon} text-[13px]`} />
                  </div>
                  <span className="text-[12px] font-medium flex-1">{prod.name}</span>
                  <i className="ti ti-dots text-muted-foreground/50 cursor-pointer" />
                </div>
              ))}
            </CardWrapper>

            <CardWrapper>
              <CardHeader title="Pipeline & Stage" action="Edit" />
              <div className="flex justify-between py-[6px] border-b border-border text-[12px]">
                <span className="text-muted-foreground">Pipeline</span>
                <span className="font-medium">{lead.pipeline}</span>
              </div>
              <div className="flex justify-between py-[6px] border-b border-border text-[12px] items-center">
                <span className="text-muted-foreground">Stage</span>
                <Badge variant="prospect">{lead.stage}</Badge>
              </div>
              <div className="flex justify-between py-[6px] text-[12px]">
                <span className="text-muted-foreground">Est. close</span>
                <span className="font-medium">{lead.estClose}</span>
              </div>
              <div className="mt-[9px]">
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-muted-foreground">Probability</span>
                  <span className="font-semibold text-green-600">{lead.probability}%</span>
                </div>
                <div className="h-[5px] bg-border rounded-full overflow-hidden">
                  <div className="h-full bg-green-500 rounded-full" style={{ width: `${lead.probability}%` }} />
                </div>
              </div>
            </CardWrapper>

            <CardWrapper>
              <CardHeader title="Tags" action="+ Add" />
              <div className="flex flex-wrap gap-[5px]">
                {lead.tags.map((tag) => (
                  <Badge key={tag} variant="outline">{tag}</Badge>
                ))}
              </div>
            </CardWrapper>

          </div>

          {/* ── Middle col ── */}
          <div className="flex flex-col gap-3 min-w-0">

            <div className="grid grid-cols-4 gap-[9px]">
              <KpiCard label="Last contacted" value={lead.lastContacted} />
              <KpiCard label="Next follow-up" value={lead.nextFollowUp} valueClass="text-blue-600" />
              <KpiCard label="Engagement" value={lead.engagement} valueClass="text-green-600" />
              <KpiCard label="Activity" value={lead.activity} valueClass="text-amber-500" />
            </div>

            <div className="bg-card rounded-[14px] border border-border overflow-hidden flex flex-col flex-1">
              <div className="flex border-b border-border px-[18px] overflow-x-auto">
                {tabs.map((tab) => (
                  <button
                    className={cn(
                      'px-[13px] pb-[11px] pt-[13px] text-[13px] bg-transparent border-none border-b-2 cursor-pointer whitespace-nowrap font-medium transition-all',
                      tab === activeTab
                        ? 'font-semibold text-blue-600 border-b-blue-600'
                        : 'text-muted-foreground border-b-transparent hover:text-foreground',
                    )}
                    key={tab}
                    onClick={() => onTabChange(tab)}
                    type="button"
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <div className="p-[18px_20px] overflow-auto flex-1">
                <TabContent
                  activeTab={activeTab}
                  tasks={tasks}
                  timeline={timeline}
                  onToggleTask={onToggleTask}
                />
              </div>
            </div>

          </div>

          {/* ── Right col ── */}
          <div className="flex flex-col gap-3">

            <CardWrapper>
              <CardHeader title="Priority" />
              <div className="flex gap-[5px]">
                {(['Cold', 'Warm', 'Hot'] as Priority[]).map((level) => (
                  <button
                    className={cn(
                      'flex-1 py-[7px] px-1 rounded-[8px] text-[12px] cursor-pointer border font-sans transition-all',
                      priority === level
                        ? level === 'Cold'
                          ? 'bg-blue-50 text-blue-700 border-blue-200 font-semibold'
                          : level === 'Warm'
                            ? 'bg-amber-50 text-amber-800 border-amber-200 font-semibold'
                            : 'bg-red-50 text-red-800 border-red-200 font-semibold'
                        : 'bg-transparent text-muted-foreground border-border hover:bg-muted',
                    )}
                    key={level}
                    onClick={() => onPriorityChange(level)}
                    type="button"
                  >
                    {level}
                  </button>
                ))}
              </div>
            </CardWrapper>

            <CardWrapper>
              <CardHeader title="Quick actions" />
              <div className="grid grid-cols-2 gap-[5px] mb-[5px]">
                {QUICK_ACTIONS.map(({ icon, label }) => (
                  <button
                    className="inline-flex items-center gap-[5px] px-2 py-[6px] text-[11px] font-medium bg-card border border-border rounded-[8px] cursor-pointer text-foreground whitespace-nowrap transition-colors hover:bg-muted justify-start"
                    key={label}
                    type="button"
                  >
                    <i className={`ti ${icon} text-blue-600`} /> {label}
                  </button>
                ))}
              </div>
              <button
                className="w-full inline-flex items-center justify-center gap-[5px] px-[13px] py-[7px] text-[12px] font-medium bg-card border border-border rounded-[8px] cursor-pointer text-foreground transition-colors hover:bg-muted mt-1"
                type="button"
              >
                <i className="ti ti-git-branch text-blue-600" /> Change Pipeline
              </button>
            </CardWrapper>

            <CardWrapper>
              <CardHeader title="Upcoming reminder" />
              <div className="bg-amber-50 rounded-[10px] p-[12px_14px] border border-amber-200">
                <div className="text-[13px] font-semibold text-amber-800 flex items-center gap-[6px]">
                  <i className="ti ti-bell text-[14px]" />
                  {lead.reminder.title}
                </div>
                <div className="text-[12px] text-amber-500 mt-[3px]">{lead.reminder.date}</div>
                <div className="text-[12px] text-amber-800 mt-[2px]">{lead.reminder.description}</div>
                <div className="flex gap-[6px] mt-[10px]">
                  <button className="inline-flex items-center gap-[5px] px-[10px] py-1 text-[11px] font-medium bg-card border border-amber-200 rounded-[8px] cursor-pointer text-foreground transition-colors hover:bg-muted" type="button">
                    Edit
                  </button>
                  <button className="inline-flex items-center gap-[5px] px-[10px] py-1 text-[11px] font-medium bg-amber-200 border border-amber-200 rounded-[8px] cursor-pointer text-amber-800 transition-colors hover:bg-amber-300" type="button">
                    Mark complete
                  </button>
                </div>
              </div>
            </CardWrapper>

            <CardWrapper>
              <CardHeader title="Tasks" action="+ Add Task" />
              {tasks.map((task, index) => (
                <div
                  className="flex items-center gap-[10px] py-[7px] border-b border-border last:border-b-0 last:pb-0 cursor-pointer select-none"
                  key={task.name}
                  onClick={() => onToggleTask(index)}
                >
                  <div className={cn('w-[14px] h-[14px] rounded-[4px] border-2 bg-card flex items-center justify-center shrink-0 transition-all', task.done ? 'border-green-500 bg-green-500' : 'border-border')}>
                    {task.done && <i className="ti ti-check text-white text-[9px]" />}
                  </div>
                  <span className={cn('flex-1 text-[12px]', task.done ? 'text-muted-foreground/50 line-through' : 'text-foreground')}>
                    {task.name}
                  </span>
                  <Badge variant="ghost" className="text-[10px]">
                    {task.due.split(' ')[0]} Jun
                  </Badge>
                </div>
              ))}
            </CardWrapper>

          </div>
        </div>
      </div>
    </div>
  );
}