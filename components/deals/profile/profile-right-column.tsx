"use client";

import { Bell, Check, GitBranch, Plus, ArrowRight, Package, Pencil, Tag, Clock } from "lucide-react";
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
    <div className="flex flex-col gap-[18px]">
      <ProfileCard title="Priority">
        {onPriorityChange ? (
          <div className="flex gap-[8px]">
            {PRIORITIES.map((level) => (
              <Button
                className={cn(
                  "h-9 flex-1 rounded-[10px] px-1 text-[14px] font-bold shadow-none border transition-all",
                  priority === level
                    ? level === "Cold"
                      ? "bg-[#EAF3FF] text-[#2F7FF0] border-[#D2E6FF] hover:bg-[#EAF3FF] active:bg-[#EAF3FF]"
                      : level === "Warm"
                        ? "bg-[#FFF3E9] text-[#E07B3A] border-[#FFE0C7] hover:bg-[#FFF3E9] active:bg-[#FFF3E9]"
                        : "bg-[#FFEEF1] text-[#F43F5E] border-[#FFD2DB] hover:bg-[#FFEEF1] active:bg-[#FFEEF1]"
                    : "bg-[#F4F4F8] text-[#8A8B96] border-transparent hover:bg-[#F4F4F8]/70 hover:text-[#1A1B25] active:bg-[#F4F4F8]",
                )}
                key={level}
                onClick={() => onPriorityChange(level)}
                size="sm"
                type="button"
              >
                {level}
              </Button>
            ))}
          </div>
        ) : (
          <Badge
            className={cn(
              "rounded-[10px] px-3 py-1 text-sm border",
              priority === "Cold"
                ? "bg-[#EAF3FF] text-[#2F7FF0] border-[#D2E6FF] font-bold"
                : priority === "Warm"
                  ? "bg-[#FFF3E9] text-[#E07B3A] border-[#FFE0C7] font-bold"
                  : "bg-[#FFEEF1] text-[#F43F5E] border-[#FFD2DB] font-bold",
            )}
          >
            {priority}
          </Badge>
        )}
      </ProfileCard>

      {(quickActions.length > 0 || onChangePipeline) && (
        <ProfileCard title="Quick actions">
          {quickActions.length > 0 && (
            <div className="grid grid-cols-2 gap-[8px]">
              {quickActions.map((item) => {
                const Icon = item.icon;
                return (
                  <Button
                    className="border border-[#EFEFF4] bg-white rounded-[10px] p-[8px_14px] text-[14.5px] font-bold text-[#43444F] hover:bg-[#FAFAFE] hover:border-[#CFCFEF] active:bg-white active:border-[#EFEFF4] transition-all justify-start gap-2 h-[40px] shadow-none"
                    key={item.label}
                    onClick={() => {
                      if (item.label === "Add Tag") onAddTag?.();
                      else if (item.label === "Add Product") onAddProduct?.();
                      else if (item.label === "Add Note") onAddNote?.();
                      else if (item.label === "Add Task") onAddTask?.();
                      else if (item.label === "Reminder") onAddReminder?.();
                      else onQuickAction?.(item.label);
                    }}
                    size="sm"
                    type="button"
                  >
                    <Icon className="size-[17px] text-[#5B57E0] shrink-0" />
                    {item.label}
                  </Button>
                );
              })}
            </div>
          )}
          {onChangePipeline && (
            <Button
              className="mt-2.5 h-[40px] w-full rounded-[10px] border border-[#EFEFF4] bg-white text-[14.5px] font-bold text-[#43444F] hover:bg-[#FAFAFE] hover:border-[#CFCFEF] active:bg-white active:border-[#EFEFF4] transition-all shadow-none gap-2"
              onClick={onChangePipeline}
              size="sm"
              type="button"
            >
              <GitBranch className="size-[17px] text-[#5B57E0] shrink-0" />
              Change Pipeline / Edit Deal
            </Button>
          )}
        </ProfileCard>
      )}

      <ProfileCard title="Next reminder" action={onAddReminder ? "+ Add" : undefined} onAction={onAddReminder}>
        {!nextReminder ? (
          <div className="flex flex-col items-center justify-center py-4 text-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-full bg-green-50 text-green-500">
              <Check className="size-4" />
            </div>
            <p className="text-xs text-muted-foreground">All reminders done!</p>
          </div>
        ) : (
          (() => {
            const isOverdue = nextReminder.status === "overdue";
            return (
              <div className="flex flex-col gap-2">
                <div className={cn("flex items-center gap-3 rounded-[12px] border p-[14px_16px] transition-all", isOverdue ? "border-[#FCA5A5] bg-[#FFF5F5]" : "border-[#EFEFF4] bg-[#FAFAFE]")}>
                  <div className={cn("w-[38px] h-[38px] rounded-[10px] bg-white flex items-center justify-center shrink-0 border shadow-[0_2px_4px_rgba(224,123,58,0.04)]", isOverdue ? "border-[#FFD6DB]" : "border-[#EFEFF4]")}>
                    <Clock className={cn("size-[18px]", isOverdue ? "text-[#F43F5E]" : "text-[#E07B3A]")} />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col gap-[3px]">
                    <span className={cn("text-[15.5px] font-extrabold truncate", isOverdue ? "text-[#F43F5E]" : "text-[#1A1B25]")}>
                      {nextReminder.title}
                    </span>
                    <span className="text-[12.5px] font-medium text-[#9A9BA6]">
                      {nextReminder.dueDate} · {nextReminder.dueTime}
                    </span>
                  </div>
                </div>
                {(onAddReminder || onToggleReminder) && (
                  <div className="flex gap-2">
                    {onAddReminder && (
                      <Button
                        className="h-8 text-[12.5px] font-bold px-3 bg-white border border-[#E2E3EC] text-[#43444F] hover:bg-[#FAFAFE] hover:border-[#CFCFEF] active:bg-white active:border-[#E2E3EC] rounded-[8px] transition-all shadow-none"
                        onClick={onAddReminder}
                        size="sm"
                        type="button"
                      >
                        Edit
                      </Button>
                    )}
                    {onToggleReminder && (
                      <Button
                        className={cn("h-8 text-[12.5px] font-bold px-3 rounded-[8px] transition-all border-none shadow-none", isOverdue ? "bg-[#FFEEF1] text-[#F43F5E] hover:bg-[#FFD6DB] active:bg-[#FFEEF1]" : "bg-[#FFF1E8] text-[#E07B3A] hover:bg-[#FFE3D1] active:bg-[#FFF1E8]")}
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

      <ProfileCard
        title={
          <>
            Open tasks
            <span className="px-2 py-[2px] rounded-[7px] text-[12.5px] font-bold ml-1.5 bg-[#F0EFFE] text-[#5B57E0]">
              {localTasks.filter((t) => !t.done).length}
            </span>
          </>
        }
        action={onAddTask ? "+ Add" : undefined}
        onAction={onAddTask}
      >
        {localTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-4 text-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-full bg-green-50 text-green-500">
              <Check className="size-4" />
            </div>
            <p className="text-xs text-muted-foreground">All tasks done!</p>
          </div>
        ) : (
          <div className="flex flex-col gap-[12px] py-1">
            {localTasks.map((task) => {
              const content = (
                <>
                  <div className={cn("flex size-[20px] shrink-0 items-center justify-center rounded-[5px] border-2 transition-all", task.done ? "border-[#16A36A] bg-[#16A36A]" : "border-[#D1D2DF] bg-white")}>
                    {task.done ? <Check className="size-3 text-white stroke-[3.5px]" /> : null}
                  </div>
                  <span className={cn("flex-1 text-[14.5px] font-semibold text-left transition-all", task.done ? "text-[#A9AAB4] line-through" : "text-[#1A1B25]")}>
                    {task.name}
                  </span>
                  {task.due && (
                    <span className="text-[11.5px] font-semibold uppercase tracking-wider text-[#A9AAB4] bg-[#F4F4F8] px-1.5 py-0.5 rounded-[4px] shrink-0">
                      {task.due.split(" ")[0]}
                    </span>
                  )}
                </>
              );

              return onToggleTask ? (
                <button
                  className="flex w-full items-center gap-[11px] text-left outline-none"
                  key={task.id}
                  onClick={() => onToggleTask(task.id)}
                  type="button"
                >
                  {content}
                </button>
              ) : (
                <div
                  className="flex w-full items-center gap-[11px] text-left"
                  key={task.id}
                >
                  {content}
                </div>
              );
            })}
          </div>
        )}
      </ProfileCard>
    </div>
  );
}