import { Bell, Check, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ReminderItem } from "../types";

interface RemindersTabProps {
  reminders: ReminderItem[];
  onToggle?: (reminderId: string) => void;
  onAdd?: () => void;
}

export function RemindersTab({ reminders, onToggle, onAdd }: RemindersTabProps) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="mb-1 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {reminders.filter((r) => r.status !== "done").length} pending
        </span>
        {onAdd && (
          <Button size="sm" variant="input-outline" className="h-7 text-xs px-3" type="button" onClick={onAdd}>
            <Plus className="size-3 mr-1" /> Add Reminder
          </Button>
        )}
      </div>

      {reminders.length === 0 ? (
        <div className="py-8 text-center text-sm text-muted-foreground/60">No reminders yet.</div>
      ) : (
        reminders.map((reminder) => (
          <div
            key={reminder.id}
            className={cn(
              "rounded-[10px] border p-3 transition-colors",
              reminder.status === "done"
                ? "border-border bg-muted/50 opacity-60"
                : reminder.status === "overdue"
                  ? "border-red-200 bg-red-50"
                  : "border-amber-200 bg-amber-50/60",
            )}
          >
            <div className="flex items-start gap-2.5">
              {onToggle ? (
                <button
                  type="button"
                  onClick={() => onToggle(reminder.id)}
                  className={cn(
                    "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border-2 transition-all",
                    reminder.status === "done"
                      ? "border-green-500 bg-green-500"
                      : "border-amber-400 bg-transparent",
                    reminder.status !== "done" ? "hover:bg-amber-100" : "cursor-default",
                  )}
                >
                  {reminder.status === "done" && <Check className="size-2.5 text-white" />}
                </button>
              ) : (
                <span
                  className={cn(
                    "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border-2",
                    reminder.status === "done"
                      ? "border-green-500 bg-green-500"
                      : "border-amber-400 bg-transparent",
                  )}
                >
                  {reminder.status === "done" && <Check className="size-2.5 text-white" />}
                </span>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className={cn("text-xs-plus font-semibold", reminder.status === "done" ? "text-muted-foreground line-through" : "text-foreground")}>
                    {reminder.title}
                  </span>
                  <Badge
                    variant={reminder.status === "done" ? "ghost" : reminder.status === "overdue" ? "destructive" : "amber"}
                    className="text-2xs py-0"
                  >
                    {reminder.status === "done" ? "Done" : reminder.status === "overdue" ? "Overdue" : "Pending"}
                  </Badge>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">{reminder.description}</p>
                <div className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground/70">
                  <Bell className="size-3" />
                  <span>{reminder.dueDate} at {reminder.dueTime}</span>
                </div>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
