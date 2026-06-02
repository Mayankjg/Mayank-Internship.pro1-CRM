"use client";

import type {
  ActiveTab,
  LeadInfo,
  Priority,
  Task,
  TimelineGroup,
} from "@/components/leads/containers/Profile-section.container";
import type { ReactNode } from "react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

import {
  ArrowRight,
  Bell,
  Box,
  Building2,
  Calendar,
  Check,
  CircleDot,
  GitBranch,
  Globe,
  Mail,
  Megaphone,
  MoreHorizontal,
  Package,
  Pencil,
  Phone,
  Plus,
  Tag,
  UserRound,
} from "lucide-react";

interface ProfileSectionPresenterProps {
  lead: LeadInfo;
  tabs: ActiveTab[];
  activeTab: ActiveTab;
  priority: Priority;
  tasks: Task[];
  timeline: TimelineGroup[];
  onTabChange: (tab: ActiveTab) => void;
  onPriorityChange: (priority: Priority) => void;
  onToggleTask: (index: number) => void;
  onBack?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

interface ProfileCardProps {
  title: string;
  action?: string;
  onAction?: () => void;
  children: ReactNode;
}

const QUICK_ACTIONS: Array<{ icon: typeof Mail; label: string }> = [
  { icon: Tag, label: "Add Tag" },
  { icon: Package, label: "Add Product" },
  { icon: Pencil, label: "Add Note" },
  { icon: Bell, label: "Reminder" },
  { icon: Check, label: "Add Task" },
  { icon: ArrowRight, label: "Priority" },
];

const PRIORITIES: Priority[] = ["Cold", "Warm", "Hot"];

function ProfileCard({ title, action, onAction, children }: ProfileCardProps) {
  return (
    <Card className="gap-0 rounded-[14px] border border-border py-0 shadow-none ring-0">
      <CardHeader className="flex flex-row items-center justify-between rounded-t-[14px] border-b border-border px-[15px] pb-[11px] pt-[13px]">
        <span className="text-xs-plus font-semibold uppercase tracking-[0.07em] text-muted-foreground">
          {title}
        </span>
        {action ? (
          <Button
            className="h-auto p-0 text-sm font-medium"
            onClick={onAction}
            size="sm"
            type="button"
            variant="link"
          >
            {action}
          </Button>
        ) : null}
      </CardHeader>
      <CardContent className="px-[15px] py-[13px]">{children}</CardContent>
    </Card>
  );
}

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
  onEdit,
}: ProfileSectionPresenterProps) {
  return (
    <div
      style={{
        transform: "scale(0.90)",
        transformOrigin: "top left",
        width: `${(1 / 0.90) * 100}%`,
      }}
    >
      <div className="flex-1 overflow-auto p-1">
        <Card className="mb-4 gap-0 rounded-[16px] border border-border py-0 shadow-none ring-0">
          <CardContent className="flex flex-wrap items-start gap-4 p-[18px_22px]">
            <Avatar className="size-[54px] shrink-0" size="lg">
              <AvatarFallback className="bg-primary/10 text-2xl font-semibold text-primary">
                {lead.initials}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-[200px] flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-2xl font-semibold text-primary-dark">
                  {lead.name}
                </span>
                <Badge variant="emerald">{lead.status}</Badge>
                <Badge variant="amber">{lead.priority}</Badge>
              </div>
              <div className="mt-[3px] text-sm text-muted-foreground">
                {lead.company}
              </div>
              <div className="mt-[10px] flex flex-wrap items-center gap-[6px]">
                <Badge variant="gray">
                  <GitBranch className="size-3" />
                  {lead.pipeline}
                </Badge>
                <Badge variant="gray">
                  <CircleDot className="size-3" />
                  {lead.stage}
                </Badge>
                <Badge variant="blue">
                  <Megaphone className="size-3" />
                  {lead.source}
                </Badge>
                <Badge variant="gray">
                  <UserRound className="size-3" />
                  {lead.assignee}
                </Badge>
                <Badge variant="outline">{lead.tag}</Badge>
              </div>
            </div>

            <div className="shrink-0 rounded-[12px] border border-border bg-muted p-[12px_18px] text-center">
              <div className="text-[28px] font-semibold leading-none text-primary-dark">
                {lead.score}
              </div>
              <div className="mt-[2px] text-xs-minus text-muted-foreground">
                Lead score
              </div>
              <Badge className="mt-[6px]" variant="active">
                {lead.scoreLabel}
              </Badge>
              <div className="mx-auto mt-2 h-[4px] w-[78px] overflow-hidden rounded-full bg-border">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${lead.score}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(220px,0.8fr)_minmax(420px,1.7fr)_minmax(220px,0.8fr)]">
          <div className="flex flex-col gap-3">
            <ProfileCard title="Contact info" action="Edit" onAction={onEdit}>
                {[
                  { icon: Mail, label: "Email", value: lead.email, isLink: true },
                  { icon: Phone, label: "Phone", value: lead.phone, isLink: true },
                  { icon: Building2, label: "Company", value: lead.company },
                  { icon: Globe, label: "Website", value: lead.website, isLink: true },
                  { icon: Megaphone, label: "Source", value: lead.source },
                  { icon: Calendar, label: "Created", value: lead.createdAt },
                ].map(({ icon: Icon, label, value, isLink }) => (
                  <div
                    className="flex items-start gap-2 border-b border-border py-[6px] text-xs last:border-b-0 last:pb-0"
                    key={label}
                  >
                    <Icon className="mt-px size-4 shrink-0 text-muted-foreground/60" />
                    <span className="w-[54px] shrink-0 text-muted-foreground">
                      {label}
                    </span>
                    <span
                      className={cn(
                        "flex-1 break-all",
                        isLink ? "text-primary" : "text-foreground",
                      )}
                    >
                      {value}
                    </span>
                  </div>
                ))}
            </ProfileCard>

            <ProfileCard title="Products" action="+ Add">
                {lead.products.map((product) => {
                  const ProductIcon = product.name
                    .toLowerCase()
                    .includes("marketing")
                    ? Megaphone
                    : Box;

                  return (
                    <div
                      className="flex items-center gap-[9px] border-b border-border py-2 last:border-b-0 last:pb-0"
                      key={product.name}
                    >
                      <div className="flex size-[27px] items-center justify-center rounded-[7px] bg-primary/10 text-primary">
                        <ProductIcon className="size-4" />
                      </div>
                      <span className="flex-1 text-xs-plus font-medium text-foreground">
                        {product.name}
                      </span>
                      <Button
                        aria-label={`More actions for ${product.name}`}
                        className="size-7 text-muted-foreground/50 hover:text-muted-foreground"
                        size="icon-sm"
                        type="button"
                        variant="ghost"
                      >
                        <MoreHorizontal className="size-4" />
                      </Button>
                    </div>
                  );
                })}
            </ProfileCard>

            <ProfileCard title="Pipeline & Stage" action="Edit" onAction={onEdit}>
                <div className="flex justify-between border-b border-border py-[6px] text-xs-plus">
                  <span className="text-muted-foreground">Pipeline</span>
                  <span className="font-medium text-foreground">{lead.pipeline}</span>
                </div>
                <div className="flex items-center justify-between border-b border-border py-[6px] text-xs-plus">
                  <span className="text-muted-foreground">Stage</span>
                  <Badge variant="prospect">{lead.stage}</Badge>
                </div>
                <div className="flex justify-between py-[6px] text-xs-plus">
                  <span className="text-muted-foreground">Est. close</span>
                  <span className="font-medium text-foreground">{lead.estClose}</span>
                </div>
                <div className="mt-[9px]">
                  <div className="mb-1 flex justify-between text-xs-plus">
                    <span className="text-muted-foreground">Probability</span>
                    <span className="font-semibold text-success">
                      {lead.probability}%
                    </span>
                  </div>
                  <div className="h-[5px] overflow-hidden rounded-full bg-border">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${lead.probability}%` }}
                    />
                  </div>
                </div>
            </ProfileCard>

            <ProfileCard title="Tags" action="+ Add">
                <div className="flex flex-wrap gap-[5px]">
                  {lead.tags.map((tag) => (
                    <Badge key={tag} variant="outline">
                      {tag}
                    </Badge>
                  ))}
                </div>
            </ProfileCard>
          </div>

          <div className="flex min-w-0 flex-col gap-3">
            <div className="grid grid-cols-4 gap-[9px]">
              {[
                { label: "Last contacted", value: lead.lastContacted },
                {
                  label: "Next follow-up",
                  value: lead.nextFollowUp,
                  className: "text-primary",
                },
                {
                  label: "Engagement",
                  value: lead.engagement,
                  className: "text-success",
                },
                {
                  label: "Activity",
                  value: lead.activity,
                  className: "text-amber-500",
                },
              ].map((item) => (
                <Card
                  className="gap-0 rounded-[11px] border border-border py-0 shadow-none ring-0"
                  key={item.label}
                >
                  <CardContent className="p-[10px_12px]">
                    <div className="mb-1 text-xs-plus text-muted-foreground">
                      {item.label}
                    </div>
                    <div className={cn("text-sm font-semibold", item.className)}>
                      {item.value}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="flex flex-1 flex-col gap-0 overflow-hidden rounded-[14px] border border-border py-0 shadow-none ring-0">
              <div className="flex overflow-x-auto border-b border-border px-[18px]">
                {tabs.map((tab) => (
                  <Button
                    className={cn(
                      "h-auto rounded-none border-b-2 bg-transparent px-[13px] pb-[11px] pt-[13px] text-sm font-medium shadow-none hover:bg-transparent",
                      tab === activeTab
                        ? "border-b-primary font-semibold text-primary"
                        : "border-b-transparent text-muted-foreground hover:text-foreground",
                    )}
                    key={tab}
                    onClick={() => onTabChange(tab)}
                    size="sm"
                    type="button"
                    variant="ghost"
                  >
                    {tab}
                  </Button>
                ))}
              </div>
              <CardContent className="flex-1 overflow-auto p-[18px_20px]">
                {activeTab === "Overview" ? (
                  <>
                    <p className="mb-2 text-xs-plus font-semibold uppercase tracking-[0.07em] text-muted-foreground">
                      Lead summary
                    </p>
                    <div className="mb-[18px] rounded-[10px] bg-muted px-[14px] py-[11px] text-xs-plus leading-[1.7] text-muted-foreground">
                      {timeline[0]?.events[0]?.sub ?? "No summary available."}
                    </div>

                    <p className="mb-2 text-xs-plus font-semibold uppercase tracking-[0.07em] text-muted-foreground">
                      Activity timeline
                    </p>
                    {timeline.map((group) => (
                      <div className="mb-[14px]" key={group.date}>
                        <div className="mb-[9px] pl-10 text-xs-plus font-semibold uppercase tracking-[0.07em] text-muted-foreground/60">
                          {group.date}
                        </div>
                        {group.events.map((event) => {
                          const eventTitle = event.title.toLowerCase();
                          const EventIcon = eventTitle.includes("note")
                            ? Pencil
                            : eventTitle.includes("reminder")
                              ? Bell
                              : eventTitle.includes("assigned")
                                ? ArrowRight
                                : eventTitle.includes("created")
                                  ? Plus
                                  : CircleDot;

                          return (
                            <div
                              className="mb-[10px] flex items-start gap-[11px]"
                              key={`${group.date}-${event.title}`}
                            >
                              <div
                                className="flex size-[30px] shrink-0 items-center justify-center rounded-full border border-border"
                                style={{
                                  backgroundColor: event.iconBg,
                                  color: event.iconColor,
                                }}
                              >
                                <EventIcon className="size-4" />
                              </div>
                              <div className="flex-1 pt-[3px]">
                                <div className="flex items-baseline gap-[7px]">
                                  <span className="text-sm font-semibold text-foreground">
                                    {event.title}
                                  </span>
                                  <span className="text-xs-plus text-muted-foreground/60">
                                    {event.time}
                                  </span>
                                </div>
                                <div className="mt-[2px] text-xs-plus text-muted-foreground">
                                  {event.sub}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </>
                ) : activeTab === "Tasks" ? (
                  <>
                    {tasks.map((task, index) => (
                      <Button
                        className="h-auto w-full justify-start gap-[10px] rounded-none border-b border-border px-0 py-[9px] text-left shadow-none last:border-b-0 last:pb-0"
                        key={task.name}
                        onClick={() => onToggleTask(index)}
                        size="sm"
                        type="button"
                        variant="ghost"
                      >
                        <div
                          className={cn(
                            "flex size-[17px] shrink-0 items-center justify-center rounded-[5px] border-2 bg-card transition-all",
                            task.done
                              ? "border-green-500 bg-green-500"
                              : "border-border",
                          )}
                        >
                          {task.done ? <Check className="size-3 text-white" /> : null}
                        </div>
                        <span
                          className={cn(
                            "flex-1 text-sm",
                            task.done
                              ? "text-muted-foreground/50 line-through"
                              : "text-foreground",
                          )}
                        >
                          {task.name}
                        </span>
                        <span className="text-xs-plus text-muted-foreground/60">
                          Due {task.due}
                        </span>
                      </Button>
                    ))}
                  </>
                ) : (
                  <div className="py-10 text-center text-sm text-muted-foreground/60">
                    No {activeTab.toLowerCase()} yet.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-col gap-3">
            <ProfileCard title="Priority">
                <div className="flex gap-[5px]">
                  {PRIORITIES.map((level) => (
                    <Button
                      className={cn(
                        "h-auto flex-1 rounded-[8px] px-1 py-[7px] text-xs-plus shadow-none",
                        priority === level
                          ? level === "Cold"
                            ? "border-primary/20 bg-primary/10 font-semibold text-primary"
                            : level === "Warm"
                              ? "border-amber-200 bg-amber-50 font-semibold text-amber-800"
                              : "border-red-200 bg-red-50 font-semibold text-red-800"
                          : "border-border bg-transparent text-muted-foreground hover:bg-muted",
                      )}
                      key={level}
                      onClick={() => onPriorityChange(level)}
                      size="sm"
                      type="button"
                      variant="input-outline"
                    >
                      {level}
                    </Button>
                  ))}
                </div>
            </ProfileCard>

            <ProfileCard title="Quick actions">
                <div className="mb-[5px] grid grid-cols-2 gap-[5px]">
                  {QUICK_ACTIONS.map(({ icon: Icon, label }) => (
                    <Button
                      className="justify-start"
                      key={label}
                      size="sm"
                      variant="input-outline"
                    >
                      <Icon className="size-3.5" />
                      {label}
                    </Button>
                  ))}
                </div>
                <Button
                  className="mt-1 h-auto w-full rounded-[8px] py-[7px] text-2xs-plus"
                  size="sm"
                  variant="input-outline"
                >
                  <GitBranch className="size-3.5 text-primary" />
                  Change Pipeline
                </Button>
            </ProfileCard>

            <ProfileCard title="Upcoming reminder">
                <div className="rounded-[10px] border border-amber-200 bg-amber-50 p-[12px_14px]">
                  <div className="flex items-center gap-[6px] text-xs-plus font-semibold text-amber-800">
                    <Bell className="size-4" />
                    {lead.reminder.title}
                  </div>
                  <div className="mt-[3px] text-2xs-plus text-amber-500">
                    {lead.reminder.date}
                  </div>
                  <div className="mt-[2px] text-2xs-plus text-amber-800">
                    {lead.reminder.description}
                  </div>
                  <div className="mt-[10px] flex gap-[6px]">
                    <Button
                      className="h-auto rounded-[8px] border-amber-200 px-[10px] py-1 text-xs-minus"
                      size="sm"
                      variant="input-outline"
                    >
                      Edit
                    </Button>
                    <Button
                      className="h-auto rounded-[8px] border-amber-200 bg-amber-200 px-[10px] py-1 text-xs-minus text-amber-800 shadow-none hover:bg-amber-300"
                      size="sm"
                    >
                      Mark complete
                    </Button>
                  </div>
                </div>
            </ProfileCard>

            <ProfileCard title="Tasks" action="+ Add Task">
                {tasks.map((task, index) => (
                  <Button
                    className="h-auto w-full justify-start gap-[10px] rounded-none border-b border-border px-0 py-[7px] text-left shadow-none last:border-b-0 last:pb-0"
                    key={task.name}
                    onClick={() => onToggleTask(index)}
                    size="sm"
                    type="button"
                    variant="ghost"
                  >
                    <div
                      className={cn(
                        "flex size-[14px] shrink-0 items-center justify-center rounded-[4px] border-2 bg-card transition-all",
                        task.done ? "border-green-500 bg-green-500" : "border-border",
                      )}
                    >
                      {task.done ? <Check className="size-2.5 text-white" /> : null}
                    </div>
                    <span
                      className={cn(
                        "flex-1 text-xs-plus",
                        task.done
                          ? "text-muted-foreground/50 line-through"
                          : "text-foreground",
                      )}
                    >
                      {task.name}
                    </span>
                    <Badge className="text-xs" variant="ghost">
                      {task.due.split(" ")[0]} Jun
                    </Badge>
                  </Button>
                ))}
            </ProfileCard>
          </div>
        </div>
      </div>
    </div>
  );
}