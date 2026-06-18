"use client";

import { Bell, Check, GitBranch, Plus, ArrowRight, Bell as BellIcon, Package, Pencil, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ProfileCard } from "./profile-card";
import type { DealInfo, Priority, Task, ReminderItem } from "./types";

const QUICK_ACTIONS: Array<{ icon: React.ElementType; label: string }> = [
  { icon: Tag, label: "Add Tag" },
  { icon: Package, label: "Add Product" },
  { icon: Pencil, label: "Add Note" },
  { icon: Bell, label: "Reminder" },
  { icon: Check, label: "Add Task" },
  { icon: ArrowRight, label: "Priority" },
];

const PRIORITIES: Priority[] = ["Cold", "Warm", "Hot"];

interface ProfileRightColumnProps {
  lead: DealInfo;
  priority: Priority;
  localTasks: Task[];
  reminders: ReminderItem[];
  onPriorityChange: (p: Priority) => void;
  onToggleTask: (taskId: string) => void;
  onToggleReminder: (reminderId: string) => void;
  onAddTask: () => void;
  onAddTag: () => void;
  onAddProduct: () => void;
  onAddNote: () => void;
  onAddReminder: () => void;
  onChangePipeline: () => void;
  onQuickAction?: (label: string) => void;
}

export function ProfileRightColumn({
  lead,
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

  return (
    <div className="flex flex-col gap-3">
      {/* Priority */}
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

      {/* Quick Actions */}
      <ProfileCard title="Quick actions">
        <div className="mb-[5px] grid grid-cols-2 gap-[5px]">
          {QUICK_ACTIONS.map(({ icon: Icon, label }) => (
            <Button
              className="justify-start hover:opacity-90"
              key={label}
              onClick={() => {
                if (label === "Add Tag") onAddTag();
                else if (label === "Add Product") onAddProduct();
                else if (label === "Add Note") onAddNote();
                else if (label === "Add Task") onAddTask();
                else if (label === "Reminder") onAddReminder();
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
        <Button
          className="mt-1 h-auto w-full rounded-[8px] py-[7px] text-2xs-plus hover:opacity-90 shadow-none border-border"
          onClick={onChangePipeline}
          size="sm"
          type="button"
          variant="input-outline"
        >
          <GitBranch className="size-3.5 text-primary" />
          Change Pipeline / Edit Deal
        </Button>
      </ProfileCard>

      {/* Upcoming Reminder */}
      <ProfileCard title="Upcoming reminder">
        {!nextReminder ? (
          <div className="flex flex-col items-center justify-center py-4 text-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-full bg-green-50 text-green-500">
              <Check className="size-4" />
            </div>
            <p className="text-xs text-muted-foreground">All reminders done!</p>
            <Button size="sm" variant="input-outline" className="h-7 text-xs px-3 mt-1 hover:opacity-95" type="button" onClick={onAddReminder}>
              <Plus className="size-3 mr-1" /> Add Reminder
            </Button>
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
                <div className="mt-[10px] flex gap-[6px]">
                  <Button
                    className={cn("h-auto rounded-[8px] px-[10px] py-1 text-xs-minus bg-white hover:bg-slate-50", isOverdue ? "border-red-200" : "border-amber-200")}
                    onClick={onAddReminder}
                    size="sm"
                    type="button"
                    variant="input-outline"
                  >
                    Edit
                  </Button>
                  <Button
                    className={cn("h-auto rounded-[8px] px-[10px] py-1 text-xs-minus shadow-none border-transparent", isOverdue ? "bg-red-200 text-red-800 hover:bg-red-300" : "bg-amber-200 text-amber-800 hover:bg-amber-300")}
                    onClick={() => onToggleReminder(nextReminder.id)}
                    size="sm"
                    type="button"
                  >
                    Mark complete
                  </Button>
                </div>
              </div>
            );
          })()
        )}
      </ProfileCard>

      {/* Tasks */}
      <ProfileCard title="Tasks" action="+ Add Task" onAction={onAddTask}>
        {localTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-4 text-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-full bg-green-50 text-green-500">
              <Check className="size-4" />
            </div>
            <p className="text-xs text-muted-foreground">All tasks done!</p>
            <Button size="sm" variant="input-outline" className="h-7 text-xs px-3 mt-1 hover:opacity-95" type="button" onClick={onAddTask}>
              <Plus className="size-3 mr-1" /> Add Task
            </Button>
          </div>
        ) : (
          localTasks.map((task) => (
            <Button
              className="h-auto w-full justify-start gap-[10px] rounded-none border-b border-border px-0 py-[7px] text-left shadow-none last:border-b-0 last:pb-0 hover:bg-transparent"
              key={task.id}
              onClick={() => onToggleTask(task.id)}
              size="sm"
              type="button"
              variant="ghost"
            >
              <div className={cn("flex size-[14px] shrink-0 items-center justify-center rounded-[4px] border-2 bg-card transition-all", task.done ? "border-green-500 bg-green-500" : "border-border")}>
                {task.done ? <Check className="size-2.5 text-white" /> : null}
              </div>
              <span className={cn("flex-1 text-xs-plus text-left", task.done ? "text-muted-foreground/50 line-through" : "text-foreground")}>
                {task.name}
              </span>
              <Badge className="text-xs" variant="ghost">
                {task.due.split(" ")[0]} {task.due.split(" ")[1] ?? ""}
              </Badge>
            </Button>
          ))
        )}
      </ProfileCard>
    </div>
  );
}