"use client";

import { Loader2 } from "lucide-react";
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
import { DateTimePicker } from "@/components/shared/date-time-picker";


export interface ReminderFormDialogPresenterProps {
  isOpen:        boolean;
  onOpenChange:  (open: boolean) => void;
  reminder:      ReminderData | null;   // null = create mode
  // Fields
  formTitle:       string;
  formDescription: string;
  formRemindDate:  string;
  formRemindTime:  string;
  // Handlers
  onTitleChange:       (v: string) => void;
  onDescriptionChange: (v: string) => void;
  onRemindDateChange:  (v: string) => void;
  onRemindTimeChange:  (v: string) => void;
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
  onTitleChange,
  onDescriptionChange,
  onRemindDateChange,
  onRemindTimeChange,
  onSubmit,
  isSubmitting = false,
}: ReminderFormDialogPresenterProps) {
  const isEdit = !!reminder;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white border border-gray-200 p-6 rounded-2xl sm:max-w-2xl w-full shadow-lg max-h-[90vh]">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">
            {isEdit ? "Edit Reminder" : "New Reminder"}
          </DialogTitle>
          <DialogDescription className="text-gray-500 text-sm">
            {isEdit 
              ? "Update the reminder details below. Click save to store changes." 
              : "Fill in the details to create a new reminder."}
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[calc(90vh-200px)] overflow-y-auto scrollbar-hide">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 px-1">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                Reminder Details
              </h3>

              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="reminder-title"
                  className="text-xs font-semibold text-gray-500 uppercase tracking-wide"
                >
                  Reminder Title *
                </Label>
                <Input
                  required
                  id="reminder-title"
                  placeholder="e.g. Follow up with client"
                  value={formTitle}
                  onChange={(e) => onTitleChange(e.target.value)}
                  className="border-gray-200 h-9 rounded-lg focus-visible:ring-1 text-sm bg-white"
                />
              </div>
            </div>

            <div className="space-y-4 border-t pt-4">
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                Schedule
              </h3>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="reminder-date"
                    className="text-xs font-semibold text-gray-500 uppercase tracking-wide"
                  >
                    Date *
                  </Label>
                  <DateTimePicker
                    id="reminder-date"
                    required
                    mode="date"
                    value={formRemindDate}
                    onChange={onRemindDateChange}
                    minDate={new Date()}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="reminder-time"
                    className="text-xs font-semibold text-gray-500 uppercase tracking-wide"
                  >
                    Time *
                  </Label>
                  <DateTimePicker
                    id="reminder-time"
                    required
                    mode="time"
                    value={formRemindTime}
                    onChange={onRemindTimeChange}
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1.5 border-t pt-4">
              <Label
                htmlFor="reminder-description"
                className="text-xs font-semibold text-gray-500 uppercase tracking-wide"
              >
                Description
              </Label>
              <Textarea
                id="reminder-description"
                placeholder="e.g. Discuss pricing and contract terms"
                value={formDescription}
                onChange={(e) => onDescriptionChange(e.target.value)}
                className="min-h-[80px] border-gray-200 rounded-lg focus-visible:ring-1 text-sm bg-white resize-none"
                rows={3}
              />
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
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isSubmitting ? (isEdit ? "Updating..." : "Creating...") : "Save Reminder"}
              </Button>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}

