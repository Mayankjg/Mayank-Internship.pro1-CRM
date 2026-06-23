"use client";

import { Bell, Check, GitBranch, Plus, ArrowRight, Package, Pencil, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ProfileCard } from "./profile-card";
import type { DealInfo, Priority, Task, ReminderItem } from "./types";

const QUICK_ACTIONS: Array<{ icon: React.ElementType; label: string; enabled: (actions: QuickActionHandlers) => boolean }> = [
  { icon: Tag, label: "Add Tag", enabled: (actions) => Boolean(actions.onAddTag) },
  { icon: Package, label: "Add Product", enabled: (actions) => Boolean(actions.onAddProduct) },
  { icon: Pencil, label: "Add Note", enabled: (actions) => Boolean(actions.onAddNote) },
  { icon: Bell, label: "Reminder", enabled: (actions) => Boolean(actions.onAddReminder) },
  { icon: Check, label: "Add Task", enabled: (actions) => Boolean(actions.onAddTask) },
  { icon: ArrowRight, label: "Priority", enabled: (actions) => Boolean(actions.onQuickAction) },
];

const PRIORITIES: Priority[] = ["Cold", "Warm", "Hot"];

interface QuickActionHandlers {
  onAddTask?: () => void;
  onAddTag?: () => void;
  onAddProduct?: () => void;
  onAddNote?: () => void;
  onAddReminder?: () => void;
  onQuickAction?: (label: string) => void;
}

interface ProfileRightColumnProps extends QuickActionHandlers {
  lead: DealInfo;
  priority: Priority;
  localTasks: Task[];
  reminders: ReminderItem[];
  onPriorityChange?: (p: Priority) => void;
  onToggleTask?: (taskId: string) => void;
  onToggleReminder?: (reminderId: string) => void;
  onChangePipeline?: () => void;
}

export function ProfileRightColumn({
  priority,
  localTasks,
  reminders,
  onPriorityChange,
  onToggleTask,
  onToggleReminder,
  onAddTask,
  onAddTag,
  onAddProduct,
  onAddNote,
  onAddReminder,
  onChangePipeline,
  onQuickAction,
}: ProfileRightColumnProps) {
  const nextReminder = reminders.find((r) => r.status === "pending" || r.status === "overdue");
  const actionHandlers = { onAddTask, onAddTag, onAddProduct, onAddNote, onAddReminder, onQuickAction };
  const quickActions = QUICK_ACTIONS.filter((action) => action.enabled(actionHandlers));

  return (
    <div className="flex flex-col gap-3">
      <ProfileCard title="Priority">
        {onPriorityChange ? (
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
        ) : (
          <Badge
            className={cn(
              "rounded-[8px] px-3 py-1 text-xs-plus",
              priority === "Cold"
                ? "border-primary/20 bg-primary/10 text-primary"
                : priority === "Warm"
                  ? "border-amber-200 bg-amber-50 text-amber-800"
                  : "border-red-200 bg-red-50 text-red-800",
            )}
            variant="outline"
          >
            {priority}
          </Badge>
        )}
      </ProfileCard>

      {(quickActions.length > 0 || onChangePipeline) && (
        <ProfileCard title="Quick actions">
          {quickActions.length > 0 && (
            <div className="mb-[5px] grid grid-cols-2 gap-[5px]">
              {quickActions.map(({ icon: Icon, label }) => (
                <Button
                  className="justify-start"
                  key={label}
                  onClick={() => {
                    if (label === "Add Tag") onAddTag?.();
                    else if (label === "Add Product") onAddProduct?.();
                    else if (label === "Add Note") onAddNote?.();
                    else if (label === "Add Task") onAddTask?.();
                    else if (label === "Reminder") onAddReminder?.();
                    else onQuickAction?.(label);
                  }}
                  size="sm"
                  type="button"
                  variant="input-outline"
                >
                  <Icon className="size-3.5" />
                  {label}
                </Button>
              ))}
            </div>
          )}
          {onChangePipeline && (
            <Button
              className="mt-1 h-auto w-full rounded-[8px] py-[7px] text-2xs-plus"
              onClick={onChangePipeline}
              size="sm"
              type="button"
              variant="input-outline"
            >
              <GitBranch className="size-3.5 text-primary" />
              Change Pipeline / Edit Deal
            </Button>
          )}
        </ProfileCard>
      )}

      <ProfileCard title="Upcoming reminder">
        {!nextReminder ? (
          <div className="flex flex-col items-center justify-center py-4 text-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-full bg-green-50 text-green-500">
              <Check className="size-4" />
            </div>
            <p className="text-xs text-muted-foreground">All reminders done!</p>
            {onAddReminder && (
              <Button size="sm" variant="input-outline" className="h-7 text-xs px-3 mt-1" type="button" onClick={onAddReminder}>
                <Plus className="size-3 mr-1" /> Add Reminder
              </Button>
            )}
          </div>
        ) : (
          (() => {
            const isOverdue = nextReminder.status === "overdue";
            return (
              <div className={cn("rounded-[10px] border p-[12px_14px]", isOverdue ? "border-red-200 bg-red-50" : "border-amber-200 bg-amber-50")}>
                <div className={cn("flex items-center gap-[6px] text-xs-plus font-semibold", isOverdue ? "text-red-800" : "text-amber-800")}>
                  <Bell className="size-4" />
                  {nextReminder.title}
                </div>
                <div className={cn("mt-[3px] text-2xs-plus font-medium", isOverdue ? "text-red-500" : "text-amber-500")}>
                  {nextReminder.dueDate} at {nextReminder.dueTime}
                </div>
                <div className={cn("mt-[2px] text-2xs-plus", isOverdue ? "text-red-800" : "text-amber-800")}>
                  {nextReminder.description}
                </div>
                {(onAddReminder || onToggleReminder) && (
                  <div className="mt-[10px] flex gap-[6px]">
                    {onAddReminder && (
                      <Button
                        className={cn("h-auto rounded-[8px] px-[10px] py-1 text-xs-minus", isOverdue ? "border-red-200" : "border-amber-200")}
                        onClick={onAddReminder}
                        size="sm"
                        type="button"
                        variant="input-outline"
                      >
                        Edit
                      </Button>
                    )}
                    {onToggleReminder && (
                      <Button
                        className={cn("h-auto rounded-[8px] px-[10px] py-1 text-xs-minus shadow-none", isOverdue ? "border-red-200 bg-red-200 text-red-800 hover:bg-red-300" : "border-amber-200 bg-amber-200 text-amber-800 hover:bg-amber-300")}
                        onClick={() => onToggleReminder(nextReminder.id)}
                        size="sm"
                        type="button"
                      >
                        Mark complete
                      </Button>
                    )}
                  </div>
                )}
              </div>
            );
          })()
        )}
      </ProfileCard>

      <ProfileCard title="Tasks" action={onAddTask ? "+ Add Task" : undefined} onAction={onAddTask}>
        {localTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-4 text-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-full bg-green-50 text-green-500">
              <Check className="size-4" />
            </div>
            <p className="text-xs text-muted-foreground">All tasks done!</p>
            {onAddTask && (
              <Button size="sm" variant="input-outline" className="h-7 text-xs px-3 mt-1" type="button" onClick={onAddTask}>
                <Plus className="size-3 mr-1" /> Add Task
              </Button>
            )}
          </div>
        ) : (
          localTasks.map((task) => {
            const content = (
              <>
                <div className={cn("flex size-[14px] shrink-0 items-center justify-center rounded-[4px] border-2 bg-card transition-all", task.done ? "border-green-500 bg-green-500" : "border-border")}>
                  {task.done ? <Check className="size-2.5 text-white" /> : null}
                </div>
                <span className={cn("flex-1 text-xs-plus text-left", task.done ? "text-muted-foreground/50 line-through" : "text-foreground")}>
                  {task.name}
                </span>
                <Badge className="text-xs" variant="ghost">
                  {task.due.split(" ")[0]} {task.due.split(" ")[1] ?? ""}
                </Badge>
              </>
            );

            return onToggleTask ? (
              <Button
                className="h-auto w-full justify-start gap-[10px] rounded-none border-b border-border px-0 py-[7px] text-left shadow-none last:border-b-0 last:pb-0"
                key={task.id}
                onClick={() => onToggleTask(task.id)}
                size="sm"
                type="button"
                variant="ghost"
              >
                {content}
              </Button>
            ) : (
              <div
                className="flex w-full items-center gap-[10px] border-b border-border py-[7px] text-left last:border-b-0 last:pb-0"
                key={task.id}
              >
                {content}
              </div>
            );
          })
        )}
      </ProfileCard>
    </div>
  );
}
