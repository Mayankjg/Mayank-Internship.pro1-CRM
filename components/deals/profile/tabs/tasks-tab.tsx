import { Check, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Task } from "../types";

interface TasksTabProps {
  tasks: Task[];
  onToggle?: (taskId: string) => void;
  onAdd?: () => void;
}

export function TasksTab({ tasks, onToggle, onAdd }: TasksTabProps) {
  return (
    <>
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {tasks.filter((t) => !t.done).length} remaining
        </span>
        {onAdd && (
          <Button size="sm" variant="input-outline" className="h-7 text-xs px-3" type="button" onClick={onAdd}>
            <Plus className="size-3 mr-1" /> Add Task
          </Button>
        )}
      </div>
      {tasks.length === 0 ? (
        <div className="py-8 text-center text-sm text-muted-foreground/60">No tasks yet.</div>
      ) : (
        tasks.map((task) => {
          const content = (
            <>
              <div className={cn("flex size-[17px] shrink-0 items-center justify-center rounded-[5px] border-2 bg-card transition-all", task.done ? "border-green-500 bg-green-500" : "border-border")}>
                {task.done ? <Check className="size-3 text-white" /> : null}
              </div>
              <span className={cn("flex-1 text-sm text-left", task.done ? "text-muted-foreground/50 line-through" : "text-foreground")}>
                {task.name}
              </span>
              <span className="text-xs-plus text-muted-foreground/60">Due {task.due}</span>
            </>
          );

          return onToggle ? (
            <Button
              className="h-auto w-full justify-start gap-[10px] rounded-none border-b border-border px-0 py-[9px] text-left shadow-none last:border-b-0 last:pb-0"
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
              className="flex w-full items-center gap-[10px] border-b border-border py-[9px] text-left last:border-b-0 last:pb-0"
              key={task.id}
            >
              {content}
            </div>
          );
        })
      )}
    </>
  );
}
