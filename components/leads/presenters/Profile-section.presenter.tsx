import type {
  ActiveTab,
  LeadInfo,
  Priority,
  Task,
  TimelineGroup,
} from '@/components/leads/containers/Profile-section.container';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader as ShadCardHeader,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';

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

function SectionCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <Card className={cn('rounded-[14px] gap-0 py-0 ring-0 border border-border shadow-none', className)}>
      {children}
    </Card>
  );
}

function SectionCardHeader({ title, action }: { title: string; action?: string }) {
  return (
    <ShadCardHeader className="flex flex-row justify-between items-center px-[15px] pt-[13px] pb-[11px] border-b border-border rounded-t-[14px]">
      <span className="text-xs-minus font-semibold text-muted-foreground uppercase tracking-[0.07em]">
        {title}
      </span>
      {action && (
        <span className="text-xs-plus text-blue-600 cursor-pointer font-medium hover:underline">
          {action}
        </span>
      )}
    </ShadCardHeader>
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
    <div className="flex gap-2 py-[6px] border-b border-border last:border-b-0 last:pb-0 items-start text-2xs-plus">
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
    <Card className="rounded-[11px] gap-0 py-0 ring-0 border border-border shadow-none">
      <CardContent className="p-[10px_12px]">
        <div className="text-xs-minus text-muted-foreground mb-1">{label}</div>
        <div className={cn('text-xs-plus font-semibold', valueClass)}>{value}</div>
      </CardContent>
    </Card>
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
        <p className="text-xs-minus font-semibold text-muted-foreground uppercase tracking-[0.07em] mb-2">
          Lead summary
        </p>
        <div className="bg-muted rounded-[10px] px-[14px] py-[11px] text-2xs-plus text-muted-foreground leading-[1.7] mb-[18px]">
          {timeline[0]?.events[0]?.sub ?? 'No summary available.'}
        </div>

        <p className="text-xs-minus font-semibold text-muted-foreground uppercase tracking-[0.07em] mb-2">
          Activity timeline
        </p>
        {timeline.map((group) => (
          <div className="mb-[14px]" key={group.date}>
            <div className="text-xs-minus font-semibold text-muted-foreground/60 uppercase tracking-[0.07em] mb-[9px] pl-10">
              {group.date}
            </div>
            {group.events.map((event) => (
              <div className="flex gap-[11px] mb-[10px] items-start" key={event.title}>
                <div
                  className="w-[30px] h-[30px] rounded-full flex items-center justify-center text-xs-plus shrink-0 border border-border"
                  style={{ background: event.iconBg, color: event.iconColor }}
                >
                  <i className={`ti ${event.icon}`} />
                </div>
                <div className="flex-1 pt-[3px]">
                  <div className="flex items-baseline gap-[7px]">
                    <span className="text-xs-plus font-semibold text-foreground">{event.title}</span>
                    <span className="text-xs-minus text-muted-foreground/60">{event.time}</span>
                  </div>
                  <div className="text-2xs-plus text-muted-foreground mt-[2px]">{event.sub}</div>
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
              {task.done && <i className="ti ti-check text-white text-2xs" />}
            </div>
            <span className={cn('flex-1 text-xs-plus', task.done ? 'text-muted-foreground/50 line-through' : 'text-foreground')}>
              {task.name}
            </span>
            <span className="text-xs-minus text-muted-foreground/60">Due {task.due}</span>
          </div>
        ))}
      </>
    );
  }

  return (
    <div className="text-center py-10 text-xs-plus text-muted-foreground/60">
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
    <div
      style={{
        transform: 'scale(0.82)',
        transformOrigin: 'top left',
        width: `${(1 / 0.82) * 100}%`,
      }}
    >
      <div className="flex-1 overflow-auto p-1">

        {/* ── Hero ── */}
        <Card className="rounded-[16px] gap-0 py-0 ring-0 border border-border shadow-none mb-4">
          <CardContent className="p-[18px_22px] flex items-start gap-4 flex-wrap">

            <Avatar size="lg" className="w-[54px] h-[54px] shrink-0">
              <AvatarFallback className="bg-blue-50 text-blue-600 font-semibold text-xl-plus">
                {lead.initials}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-[200px]">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xl-plus font-semibold text-primary-dark">{lead.name}</span>
                <Badge variant="emerald">{lead.status}</Badge>
                <Badge variant="amber">{lead.priority}</Badge>
              </div>
              <div className="text-xs-plus text-muted-foreground mt-[3px]">{lead.company}</div>
              <div className="flex flex-wrap gap-[6px] mt-[10px] items-center">
                <Badge variant="gray">
                  <i className="ti ti-git-branch text-2xs" /> {lead.pipeline}
                </Badge>
                <Badge variant="gray">
                  <i className="ti ti-circle-dot text-2xs" /> {lead.stage}
                </Badge>
                <Badge variant="blue">
                  <i className="ti ti-brand-facebook text-2xs" /> {lead.source}
                </Badge>
                <Badge variant="gray">
                  <i className="ti ti-arrow-right text-2xs" /> {lead.assignee}
                </Badge>
                <Badge variant="outline">{lead.tag}</Badge>
              </div>
            </div>

            <div className="text-center bg-muted rounded-[12px] p-[12px_18px] border border-border shrink-0">
              <div className="text-[28px] font-semibold text-primary-dark leading-none">{lead.score}</div>
              <div className="text-xs-minus text-muted-foreground mt-[2px]">Lead score</div>
              <Badge variant="active" className="mt-[6px]">{lead.scoreLabel}</Badge>
              <div className="w-[78px] h-[4px] bg-border rounded-full mt-2 mx-auto overflow-hidden">
                <div className="h-full bg-green-500 rounded-full" style={{ width: `${lead.score}%` }} />
              </div>
            </div>

          </CardContent>
        </Card>

        {/* ── 3-col grid ── */}
        <div className="grid gap-3" style={{ gridTemplateColumns: '23% 1fr 23%' }}>

          {/* ── Left col ── */}
          <div className="flex flex-col gap-3">

            <SectionCard>
              <SectionCardHeader title="Contact info" action="Edit" />
              <CardContent className="px-[15px] py-[13px]">
                <InfoRow icon="ti-mail" label="Email" value={lead.email} isLink />
                <InfoRow icon="ti-phone" label="Phone" value={lead.phone} isLink />
                <InfoRow icon="ti-building" label="Company" value={lead.company} />
                <InfoRow icon="ti-world" label="Website" value={lead.website} isLink />
                <InfoRow icon="ti-brand-facebook" label="Source" value={lead.source} />
                <InfoRow icon="ti-calendar" label="Created" value={lead.createdAt} />
              </CardContent>
            </SectionCard>

            <SectionCard>
              <SectionCardHeader title="Products" action="+ Add" />
              <CardContent className="px-[15px] py-[13px]">
                {lead.products.map((prod) => (
                  <div className="flex items-center gap-[9px] py-2 border-b border-border last:border-b-0 last:pb-0" key={prod.name}>
                    <div className="w-[27px] h-[27px] rounded-[7px] bg-blue-50 flex items-center justify-center text-blue-600">
                      <i className={`ti ${prod.icon} text-xs-plus`} />
                    </div>
                    <span className="text-2xs-plus font-medium flex-1 text-foreground">{prod.name}</span>
                    <i className="ti ti-dots text-muted-foreground/50 cursor-pointer" />
                  </div>
                ))}
              </CardContent>
            </SectionCard>

            <SectionCard>
              <SectionCardHeader title="Pipeline & Stage" action="Edit" />
              <CardContent className="px-[15px] py-[13px]">
                <div className="flex justify-between py-[6px] border-b border-border text-2xs-plus">
                  <span className="text-muted-foreground">Pipeline</span>
                  <span className="font-medium text-foreground">{lead.pipeline}</span>
                </div>
                <div className="flex justify-between py-[6px] border-b border-border text-2xs-plus items-center">
                  <span className="text-muted-foreground">Stage</span>
                  <Badge variant="prospect">{lead.stage}</Badge>
                </div>
                <div className="flex justify-between py-[6px] text-2xs-plus">
                  <span className="text-muted-foreground">Est. close</span>
                  <span className="font-medium text-foreground">{lead.estClose}</span>
                </div>
                <div className="mt-[9px]">
                  <div className="flex justify-between text-xs-minus mb-1">
                    <span className="text-muted-foreground">Probability</span>
                    <span className="font-semibold text-success">{lead.probability}%</span>
                  </div>
                  <div className="h-[5px] bg-border rounded-full overflow-hidden">
                    <div className="h-full bg-green-500 rounded-full" style={{ width: `${lead.probability}%` }} />
                  </div>
                </div>
              </CardContent>
            </SectionCard>

            <SectionCard>
              <SectionCardHeader title="Tags" action="+ Add" />
              <CardContent className="px-[15px] py-[13px]">
                <div className="flex flex-wrap gap-[5px]">
                  {lead.tags.map((tag) => (
                    <Badge key={tag} variant="outline">{tag}</Badge>
                  ))}
                </div>
              </CardContent>
            </SectionCard>

          </div>

          {/* ── Middle col ── */}
          <div className="flex flex-col gap-3 min-w-0">

            <div className="grid grid-cols-4 gap-[9px]">
              <KpiCard label="Last contacted" value={lead.lastContacted} />
              <KpiCard label="Next follow-up" value={lead.nextFollowUp} valueClass="text-blue-600" />
              <KpiCard label="Engagement" value={lead.engagement} valueClass="text-success" />
              <KpiCard label="Activity" value={lead.activity} valueClass="text-amber-500" />
            </div>

            <Card className="rounded-[14px] gap-0 py-0 ring-0 border border-border shadow-none overflow-hidden flex flex-col flex-1">
              <div className="flex border-b border-border px-[18px] overflow-x-auto">
                {tabs.map((tab) => (
                  <button
                    className={cn(
                      'px-[13px] pb-[11px] pt-[13px] text-xs-plus bg-transparent border-none border-b-2 cursor-pointer whitespace-nowrap font-medium transition-all',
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
              <CardContent className="p-[18px_20px] overflow-auto flex-1">
                <TabContent
                  activeTab={activeTab}
                  tasks={tasks}
                  timeline={timeline}
                  onToggleTask={onToggleTask}
                />
              </CardContent>
            </Card>

          </div>

          {/* ── Right col ── */}
          <div className="flex flex-col gap-3">

            <SectionCard>
              <SectionCardHeader title="Priority" />
              <CardContent className="px-[15px] py-[13px]">
                <div className="flex gap-[5px]">
                  {(['Cold', 'Warm', 'Hot'] as Priority[]).map((level) => (
                    <button
                      className={cn(
                        'flex-1 py-[7px] px-1 rounded-[8px] text-2xs-plus cursor-pointer border transition-all',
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
              </CardContent>
            </SectionCard>

            <SectionCard>
              <SectionCardHeader title="Quick actions" />
              <CardContent className="px-[15px] py-[13px]">
                <div className="grid grid-cols-2 gap-[5px] mb-[5px]">
                  {QUICK_ACTIONS.map(({ icon, label }) => (
                    <Button
                      key={label}
                      variant="input-outline"
                      size="sm"
                      className="justify-start text-xs-minus h-auto py-[6px] px-2 rounded-[8px]"
                    >
                      <i className={`ti ${icon} text-blue-600`} /> {label}
                    </Button>
                  ))}
                </div>
                <Button
                  variant="input-outline"
                  size="sm"
                  className="w-full text-2xs-plus h-auto py-[7px] rounded-[8px] mt-1"
                >
                  <i className="ti ti-git-branch text-blue-600" /> Change Pipeline
                </Button>
              </CardContent>
            </SectionCard>

            <SectionCard>
              <SectionCardHeader title="Upcoming reminder" />
              <CardContent className="px-[15px] py-[13px]">
                <div className="bg-amber-50 rounded-[10px] p-[12px_14px] border border-amber-200">
                  <div className="text-xs-plus font-semibold text-amber-800 flex items-center gap-[6px]">
                    <i className="ti ti-bell" />
                    {lead.reminder.title}
                  </div>
                  <div className="text-2xs-plus text-amber-500 mt-[3px]">{lead.reminder.date}</div>
                  <div className="text-2xs-plus text-amber-800 mt-[2px]">{lead.reminder.description}</div>
                  <div className="flex gap-[6px] mt-[10px]">
                    <Button
                      variant="input-outline"
                      size="sm"
                      className="text-xs-minus h-auto py-1 px-[10px] rounded-[8px] border-amber-200"
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      className="text-xs-minus h-auto py-1 px-[10px] rounded-[8px] bg-amber-200 border-amber-200 text-amber-800 hover:bg-amber-300 shadow-none"
                    >
                      Mark complete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </SectionCard>

            <SectionCard>
              <SectionCardHeader title="Tasks" action="+ Add Task" />
              <CardContent className="px-[15px] py-[13px]">
                {tasks.map((task, index) => (
                  <div
                    className="flex items-center gap-[10px] py-[7px] border-b border-border last:border-b-0 last:pb-0 cursor-pointer select-none"
                    key={task.name}
                    onClick={() => onToggleTask(index)}
                  >
                    <div className={cn(
                      'w-[14px] h-[14px] rounded-[4px] border-2 bg-card flex items-center justify-center shrink-0 transition-all',
                      task.done ? 'border-green-500 bg-green-500' : 'border-border'
                    )}>
                      {task.done && <i className="ti ti-check text-white text-2xs" />}
                    </div>
                    <span className={cn('flex-1 text-2xs-plus', task.done ? 'text-muted-foreground/50 line-through' : 'text-foreground')}>
                      {task.name}
                    </span>
                    <Badge variant="ghost" className="text-2xs">
                      {task.due.split(' ')[0]} Jun
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </SectionCard>

          </div>
        </div>
      </div>
    </div>
  );
}