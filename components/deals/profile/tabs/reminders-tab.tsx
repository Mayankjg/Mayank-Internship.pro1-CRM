import { Clock, Check, Plus } from "lucide-react";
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
      <div className="mb-3.5 flex items-center justify-between">
        <span className="text-[13px] font-extrabold uppercase tracking-[0.06em] text-[#9A9BA6]">
          {reminders.filter((r) => r.status !== "done").length} pending
        </span>
        {onAdd && (
          <Button size="sm" className="h-8 text-[13.5px] font-bold px-3.5 bg-[#5B57E0] hover:bg-[#5B57E0]/90 text-white rounded-[9px] shadow-none border-none transition-all" type="button" onClick={onAdd}>
            <Plus className="size-3.5 mr-1" /> Add Reminder
          </Button>
        )}
      </div>

      {reminders.length === 0 ? (
        <div className="py-8 text-center text-[13.5px] text-[#A9AAB4]">No reminders yet.</div>
      ) : (
        reminders.map((reminder) => {
          const isDone = reminder.status === "done";
          const isOverdue = reminder.status === "overdue";
          return (
            <div
              key={reminder.id}
              className={cn(
                "rounded-[16px] border p-[14px_16px] transition-all bg-white shadow-[0_1px_2px_rgba(20,20,40,0.03)]",
                isDone
                  ? "border-[#EFEFF4] opacity-50"
                  : isOverdue
                    ? "border-[#FCA5A5] bg-[#FFF5F5]"
                    : "border-[#EFEFF4] bg-white",
              )}
            >
              <div className="flex items-center gap-3.5">
                <div className={cn(
                  "flex w-[36px] h-[36px] shrink-0 items-center justify-center rounded-[10px] border shadow-[0_2px_4px_rgba(224,123,58,0.04)]",
                  isDone
                    ? "bg-[#F4F4F8] border-transparent text-[#A9AAB4] shadow-none"
                    : isOverdue
                      ? "bg-white border-[#FFD6DB] text-[#F43F5E] shadow-none"
                      : "bg-[#FFF1E8] border-[#EFEFF4] text-[#E07B3A]"
                )}>
                  <Clock className="size-[17px]" />
                </div>
                <div className="flex-1 min-w-0 flex flex-col gap-[3px] pt-0.5">
                  <span className={cn("text-[15.5px] font-extrabold truncate", isDone ? "text-[#9A9BA6] line-through font-normal" : isOverdue ? "text-[#F43F5E]" : "text-[#1A1B25]")}>
                    {reminder.title}
                  </span>
                  <span className={cn("text-[12.5px] font-medium", isDone ? "text-[#A9AAB4]" : isOverdue ? "text-[#F43F5E]" : "text-[#9A9BA6]")}>
                    {reminder.dueDate} · {reminder.dueTime}
                  </span>
                </div>
                {onToggle ? (
                  <button
                    type="button"
                    onClick={() => onToggle(reminder.id)}
                    className={cn(
                      "flex size-[18px] shrink-0 items-center justify-center rounded-full border-2 transition-all",
                      isDone
                        ? "border-[#16A36A] bg-[#16A36A]"
                        : "border-[#D1D2DF] bg-white hover:border-[#16A36A] hover:bg-green-50/50"
                    )}
                  >
                    {isDone && <Check className="size-2.5 text-white stroke-[3.5px]" />}
                  </button>
                ) : (
                  <div
                    className={cn(
                      "flex size-[18px] shrink-0 items-center justify-center rounded-full border-2",
                      isDone
                        ? "border-[#16A36A] bg-[#16A36A]"
                        : "border-[#D1D2DF] bg-white"
                    )}
                  >
                    {isDone && <Check className="size-2.5 text-white stroke-[3.5px]" />}
                  </div>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}