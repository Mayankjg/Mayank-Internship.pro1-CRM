import { useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Task } from "../types";

interface TasksTabProps {
  tasks: Task[];
  onToggle?: (taskId: string) => void;
  onAdd?: (task: { name: string; due: string }) => void;
}

export function TasksTab({ tasks, onToggle, onAdd }: TasksTabProps) {
  const [newTaskName, setNewTaskName] = useState("");

  const handleAdd = () => {
    if (!newTaskName.trim() || !onAdd) return;
    const todayStr = new Date().toISOString().split("T")[0];
    onAdd({ name: newTaskName.trim(), due: todayStr });
    setNewTaskName("");
  };

  return (
    <div className="flex flex-col gap-2.5">
      {onAdd && (
        <div className="flex gap-[10px] items-center mb-3">
          <input
            type="text"
            className="flex-1 border border-[#E8E9F0] rounded-[10px] h-[40px] px-3.5 text-[14.5px] text-[#1A1B25] placeholder:text-[#A9AAB4] outline-none focus:border-[#5B57E0]/50 transition-colors"
            placeholder="Add a task..."
            value={newTaskName}
            onChange={(e) => setNewTaskName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAdd();
            }}
          />
          <Button
            className="h-[40px] rounded-[10px] bg-[#5B57E0] hover:bg-[#5B57E0]/90 px-[18px] text-[14.5px] font-bold text-white shadow-none border-none transition-all"
            disabled={!newTaskName.trim()}
            onClick={handleAdd}
            size="sm"
            type="button"
          >
            Add
          </Button>
        </div>
      )}

      {tasks.length === 0 ? (
        <div className="py-8 text-center text-[13.5px] text-[#A9AAB4]">No tasks yet.</div>
      ) : (
        tasks.map((task) => {
          const content = (
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className={cn("flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border-2 transition-all", task.done ? "border-[#16A36A] bg-[#16A36A]" : "border-[#D1D2DF] bg-white")}>
                  {task.done ? <Check className="size-2.5 text-white stroke-[3.5px]" /> : null}
                </div>
                <span className={cn("text-[14.5px] font-bold text-left transition-all truncate", task.done ? "text-[#A9AAB4] line-through font-normal" : "text-[#1A1B25]")}>
                  {task.name}
                </span>
              </div>
              <span className={cn("text-[13.5px] font-bold tracking-[-0.2px] shrink-0 ml-4", task.done ? "text-[#A9AAB4]" : "text-[#8A8B96]")}>
                {task.due ? task.due.split(" ")[0] : ""}
              </span>
            </div>
          );

          return onToggle ? (
            <Button
              className="h-auto w-full justify-start rounded-[11px] border border-[#EFEFF4] bg-white p-[15px_17px] mb-2 text-left shadow-[0_1px_2px_rgba(20,20,40,0.01)] hover:bg-[#FAFAFE]/50 hover:border-[#E8E9F0] transition-all last:mb-0"
              key={task.id}
              onClick={() => onToggle(task.id)}
              size="sm"
              type="button"
              variant="ghost"
            >
              {content}
            </Button>
          ) : (
            <div
              className="flex w-full items-center gap-[10px] rounded-[11px] border border-[#EFEFF4] bg-white p-[15px_17px] mb-2 text-left shadow-[0_1px_2px_rgba(20,20,40,0.01)] last:mb-0"
              key={task.id}
            >
              {content}
            </div>
          );
        })
      )}
    </div>
  );
}