"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import type { TaskPriority, TaskType, CreateTaskPayload } from "@/types/task";

export interface RelatedOption {
  id: string;
  name: string;
  type: "lead" | "contact";
}

export interface TaskFormDialogPresenterProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: CreateTaskPayload) => void;
  relatedOptions: RelatedOption[];
  teamMembers: { id: string; name: string }[];
  isSubmitting?: boolean;
}

export function TaskFormDialogPresenter({
  isOpen,
  onOpenChange,
  onSubmit,
  relatedOptions,
  teamMembers,
  isSubmitting = false,
}: TaskFormDialogPresenterProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [taskType, setTaskType] = useState<TaskType>("To Do");
  const [relatedTo, setRelatedTo] = useState<string>("none"); // "none" or "type_id"
  const [priority, setPriority] = useState<TaskPriority>("Normal");
  const [dueDate, setDueDate] = useState<Date | undefined>(undefined);
  const [remindMe, setRemindMe] = useState("No reminder");
  const [assignTo, setAssignTo] = useState<string>("unassigned"); // "unassigned", "myself", or member ID

  // Reset form when opened/closed
  useEffect(() => {
    if (isOpen) {
      setTitle("");
      setDescription("");
      setTaskType("To Do");
      setRelatedTo("none");
      setPriority("Normal");
      setDueDate(undefined);
      setRemindMe("No reminder");
      setAssignTo("unassigned");
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    let relatedToId: string | undefined;
    let relatedToName: string | undefined;
    let relatedToType: "lead" | "contact" | "none" = "none";

    if (relatedTo !== "none") {
      const option = relatedOptions.find((opt) => `${opt.type}_${opt.id}` === relatedTo);
      if (option) {
        relatedToId = option.id;
        relatedToName = option.name;
        relatedToType = option.type;
      }
    }

    let assignedToId: string | undefined;
    let assignedToName: string | undefined;

    if (assignTo === "myself") {
      assignedToId = "myself";
      assignedToName = "Myself";
    } else if (assignTo === "unassigned") {
      assignedToId = undefined;
      assignedToName = undefined;
    } else {
      const member = teamMembers.find((m) => m.id === assignTo);
      if (member) {
        assignedToId = member.id;
        assignedToName = member.name;
      }
    }

    let isoDueDate = new Date().toISOString();
    if (dueDate) {
      const merged = new Date(dueDate);
      merged.setHours(12, 0, 0, 0); // Noon default
      isoDueDate = merged.toISOString();
    }

    onSubmit({
      title: title.trim(),
      description: description.trim() || undefined,
      taskType,
      relatedToId,
      relatedToName,
      relatedToType,
      priority,
      dueDate: isoDueDate,
      remindMe,
      assignedToId,
      assignedToName,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white border border-gray-200 p-6 rounded-2xl sm:max-w-2xl w-full shadow-lg max-h-[90vh]">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">
            Create New Task
          </DialogTitle>
          <DialogDescription className="text-gray-500 text-sm">
            Create a new task record. Fields marked with * are required.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[calc(90vh-200px)] pr-4">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Title */}
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Title *
              </Label>
              <Input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Follow up with client"
                className="h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
              />
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Description (optional)
              </Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Additional details..."
                className="min-h-[80px] border-[#e2e6f0] rounded-lg text-sm bg-white resize-none"
                rows={3}
              />
            </div>

            {/* Task Type and Related To */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Task Type
                </Label>
                <Select
                  value={taskType}
                  onValueChange={(val) => setTaskType(val as TaskType)}
                >
                  <SelectTrigger className="h-9 border-[#e2e6f0] rounded-lg text-sm bg-white text-left text-slate-700">
                    <SelectValue placeholder="To Do" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="To Do">To Do</SelectItem>
                    <SelectItem value="Call">Call</SelectItem>
                    <SelectItem value="Meeting">Meeting</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Related To
                </Label>
                <Select value={relatedTo} onValueChange={setRelatedTo}>
                  <SelectTrigger className="h-9 border-[#e2e6f0] rounded-lg text-sm bg-white text-left text-slate-700">
                    <SelectValue placeholder="None" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[200px]">
                    <SelectItem value="none">None</SelectItem>
                    {relatedOptions.map((opt) => (
                      <SelectItem key={`${opt.type}_${opt.id}`} value={`${opt.type}_${opt.id}`}>
                        {opt.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Priority */}
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Priority
              </Label>
              <Select
                value={priority}
                onValueChange={(val) => setPriority(val as TaskPriority)}
              >
                <SelectTrigger className="h-9 border-[#e2e6f0] rounded-lg text-sm bg-white text-left text-slate-700">
                  <SelectValue placeholder="Normal" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Normal">Normal</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Due Date */}
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Due Date
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    type="button"
                    className={cn(
                      "h-9 border-[#e2e6f0] rounded-lg bg-white text-left font-normal text-sm w-full flex items-center justify-between px-3 text-slate-700 hover:bg-slate-50 cursor-pointer shadow-none",
                      !dueDate && "text-slate-400"
                    )}
                  >
                    <span>{dueDate ? format(dueDate, "PPP") : "Pick a date"}</span>
                    <CalendarIcon size={14} className="text-slate-400" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 bg-white border border-[#e2e6f0]" align="start">
                  <Calendar
                    mode="single"
                    selected={dueDate}
                    onSelect={setDueDate}
                    autoFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Remind me and Assign To */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Remind me (optional)
                </Label>
                <Select value={remindMe} onValueChange={setRemindMe}>
                  <SelectTrigger className="h-9 border-[#e2e6f0] rounded-lg text-sm bg-white text-left text-slate-700">
                    <SelectValue placeholder="No reminder" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[200px]">
                    <SelectItem value="No reminder">No reminder</SelectItem>
                    <SelectItem value="5 minutes before">5 minutes before</SelectItem>
                    <SelectItem value="15 minutes before">15 minutes before</SelectItem>
                    <SelectItem value="30 minutes before">30 minutes before</SelectItem>
                    <SelectItem value="1 hour before">1 hour before</SelectItem>
                    <SelectItem value="1 day before">1 day before</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Assign To
                </Label>
                <Select value={assignTo} onValueChange={setAssignTo}>
                  <SelectTrigger className="h-9 border-[#e2e6f0] rounded-lg text-sm bg-white text-left text-slate-700">
                    <SelectValue placeholder="Unassigned (default)" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[200px]">
                    <SelectItem value="unassigned">Unassigned (default)</SelectItem>
                    <SelectItem value="myself">Myself</SelectItem>
                    {teamMembers.map((member) => (
                      <SelectItem key={member.id} value={member.id}>
                        {member.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter className="mt-4 gap-2 border-t pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
                className="rounded-lg h-9 border-gray-200 cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-black hover:bg-zinc-800 text-white rounded-lg h-9 shadow-sm cursor-pointer border-none"
              >
                {isSubmitting ? "Creating..." : "Create Task"}
              </Button>
            </DialogFooter>
          </form>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}