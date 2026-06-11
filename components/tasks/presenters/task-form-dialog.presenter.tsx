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
import type { TaskPriority, TaskData } from "@/types/task";
import type { CreateTaskPayload } from "@/types";

export interface RelatedOption {
  id:   string;
  name: string;
  type: "lead" | "contact";
}

export interface TaskFormDialogPresenterProps {
  isOpen:          boolean;
  onOpenChange:    (open: boolean) => void;
  onSubmit:        (payload: CreateTaskPayload, leadId: string) => void;
  relatedOptions:  RelatedOption[];
  teamMembers:     { id: string; name: string }[];
  isSubmitting?:   boolean;
  taskToEdit?:     TaskData | null;
}

export function TaskFormDialogPresenter({
  isOpen,
  onOpenChange,
  onSubmit,
  relatedOptions,
  teamMembers,
  isSubmitting = false,
  taskToEdit = null,
}: TaskFormDialogPresenterProps) {
  const [title,       setTitle]       = useState("");
  const [description, setDescription] = useState("");
  const [relatedTo,   setRelatedTo]   = useState<string>("none");   // "none" | "lead_<id>"
  const [priority,    setPriority]    = useState<TaskPriority>("medium");
  const [dueDate,     setDueDate]     = useState<Date | undefined>(undefined);
  const [assignTo,    setAssignTo]    = useState<string>("unassigned");

  // Populate form when editing
  useEffect(() => {
    if (isOpen) {
      if (taskToEdit) {
        // Edit mode - populate with existing data
        setTitle(taskToEdit.title);
        setDescription(taskToEdit.description || "");
        setRelatedTo(taskToEdit.lead_id ? `lead_${taskToEdit.lead_id}` : "none");
        setPriority(taskToEdit.priority);
        setDueDate(taskToEdit.due_at ? new Date(taskToEdit.due_at) : undefined);
        setAssignTo(taskToEdit.assigned_to || "unassigned");
      } else {
        // Create mode - reset form
        setTitle("");
        setDescription("");
        setRelatedTo("none");
        setPriority("medium");
        setDueDate(undefined);
        setAssignTo("unassigned");
      }
    }
  }, [isOpen, taskToEdit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    // relatedTo is "lead_<uuid>" — lead_id is required by CreateTaskPayload
    if (relatedTo === "none") return;
    const option = relatedOptions.find((opt) => `${opt.type}_${opt.id}` === relatedTo);
    if (!option) return;

    const leadId = option.id;

    // assigned_to
    let assignedToId: string | undefined;
    if (assignTo !== "unassigned") {
      assignedToId = assignTo; // member UUID or "myself" (replaced by auth store later)
    }

    // due_at — noon UTC to avoid timezone date shifts
    let due_at: string | undefined;
    if (dueDate) {
      const merged = new Date(dueDate);
      merged.setHours(12, 0, 0, 0);
      due_at = merged.toISOString();
    }

    const payload: CreateTaskPayload = {
      lead_id:     leadId,
      title:       title.trim(),
      description: description.trim() || undefined,
      priority,
      due_at,
      assigned_to: assignedToId,
    };

    onSubmit(payload, leadId);
  };

  // lead-only options — tasks are always lead-scoped
  const leadOptions = relatedOptions.filter((opt) => opt.type === "lead");

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white border border-gray-200 p-6 rounded-2xl sm:max-w-2xl w-full shadow-lg max-h-[90vh]">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">
            {taskToEdit ? "Edit Task" : "Create New Task"}
          </DialogTitle>
          <DialogDescription className="text-gray-500 text-sm">
            {taskToEdit 
              ? "Update the task details below." 
              : "Create a new task record. Fields marked with * are required."}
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

            {/* Lead (required) + Priority */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Lead *
                </Label>
                <Select value={relatedTo} onValueChange={setRelatedTo}>
                  <SelectTrigger className="h-9 border-[#e2e6f0] rounded-lg text-sm bg-white text-left text-slate-700">
                    <SelectValue placeholder="Select a lead" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[200px]">
                    <SelectItem value="none">None</SelectItem>
                    {leadOptions.map((opt) => (
                      <SelectItem key={opt.id} value={`lead_${opt.id}`}>
                        {opt.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Priority
                </Label>
                <Select
                  value={priority}
                  onValueChange={(val) => setPriority(val as TaskPriority)}
                >
                  <SelectTrigger className="h-9 border-[#e2e6f0] rounded-lg text-sm bg-white text-left text-slate-700">
                    <SelectValue placeholder="Medium" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Due Date + Assign To */}
            <div className="grid grid-cols-2 gap-4">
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
                disabled={isSubmitting || relatedTo === "none"}
                className="bg-black hover:bg-zinc-800 text-white rounded-lg h-9 shadow-sm cursor-pointer border-none"
              >
                {isSubmitting 
                  ? (taskToEdit ? "Updating..." : "Creating...") 
                  : (taskToEdit ? "Update Task" : "Create Task")}
              </Button>
            </DialogFooter>
          </form>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}