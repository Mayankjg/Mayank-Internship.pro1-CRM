"use client";

import { Bell } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ReminderData } from "@/types/reminder/reminder.api";

export interface ReminderFormDialogPresenterProps {
  isOpen:        boolean;
  onOpenChange:  (open: boolean) => void;
  reminder:      ReminderData | null;   // null = create mode
  // Fields
  formTitle:       string;
  formDescription: string;
  formRemindDate:  string;
  formRemindTime:  string;
  formLeadId:      string;
  // Handlers
  onTitleChange:       (v: string) => void;
  onDescriptionChange: (v: string) => void;
  onRemindDateChange:  (v: string) => void;
  onRemindTimeChange:  (v: string) => void;
  onLeadIdChange:      (v: string) => void;
  onSubmit:            () => void;
  isSubmitting?:       boolean;
}

export function ReminderFormDialogPresenter({
  isOpen,
  onOpenChange,
  reminder,
  formTitle,
  formDescription,
  formRemindDate,
  formRemindTime,
  formLeadId,
  onTitleChange,
  onDescriptionChange,
  onRemindDateChange,
  onRemindTimeChange,
  onLeadIdChange,
  onSubmit,
  isSubmitting = false,
}: ReminderFormDialogPresenterProps) {
  const isEdit = !!reminder;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            {isEdit ? "Edit Reminder" : "New Reminder"}
          </DialogTitle>
          <DialogDescription>
            {isEdit ? "Update the reminder details below." : "Fill in the details to create a new reminder."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Title */}
          <div className="space-y-1.5">
            <Label htmlFor="reminder-title">Title <span className="text-red-500">*</span></Label>
            <Input
              id="reminder-title"
              placeholder="e.g. Follow up with client"
              value={formTitle}
              onChange={(e) => onTitleChange(e.target.value)}
            />
          </div>

          {/* Lead ID */}
          {!isEdit && (
            <div className="space-y-1.5">
              <Label htmlFor="reminder-lead">Lead ID <span className="text-red-500">*</span></Label>
              <Input
                id="reminder-lead"
                placeholder="Lead UUID"
                value={formLeadId}
                onChange={(e) => onLeadIdChange(e.target.value)}
              />
            </div>
          )}

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="reminder-date">Date <span className="text-red-500">*</span></Label>
              <Input
                id="reminder-date"
                type="date"
                value={formRemindDate}
                onChange={(e) => onRemindDateChange(e.target.value)}
                min={new Date().toISOString().split("T")[0]}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reminder-time">Time <span className="text-red-500">*</span></Label>
              <Input
                id="reminder-time"
                type="time"
                value={formRemindTime}
                onChange={(e) => onRemindTimeChange(e.target.value)}
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="reminder-description">Description</Label>
            <Textarea
              id="reminder-description"
              placeholder="Optional notes..."
              value={formDescription}
              onChange={(e) => onDescriptionChange(e.target.value)}
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button onClick={onSubmit} disabled={isSubmitting || !formTitle.trim() || !formRemindDate || !formRemindTime}>
            {isSubmitting ? "Saving..." : isEdit ? "Save Changes" : "Create Reminder"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
