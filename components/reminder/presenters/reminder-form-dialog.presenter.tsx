"use client";

import { Bell, Calendar, Clock, FileText, Loader2, UserCircle } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ReminderData } from "@/types/reminder/reminder.api";

export interface LeadOption {
  id: string;
  title: string;
  contactName?: string;
}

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
  // Options
  leadOptions:     LeadOption[];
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
  leadOptions = [],
  onTitleChange,
  onDescriptionChange,
  onRemindDateChange,
  onRemindTimeChange,
  onLeadIdChange,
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
      <DialogContent className="bg-white border border-gray-200 p-6 rounded-2xl sm:max-w-md w-full shadow-lg max-h-[90vh]">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">
            {isEdit ? "Edit Reminder" : "New Reminder"}
          </DialogTitle>
          <DialogDescription className="text-gray-500 text-sm">
            {isEdit 
              ? "Update the reminder details below. Click save to store changes." 
              : "Fill in the details to create a new reminder for your lead."}
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[calc(90vh-200px)] overflow-y-auto scrollbar-hide">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 px-1">
            {/* Title */}
            <div className="flex flex-col gap-1.5">
              <Label 
                htmlFor="reminder-title" 
                className="text-xs font-semibold text-gray-500 uppercase tracking-wide"
              >
                Reminder Title *
              </Label>
              <div className="relative">
                <Bell className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  required
                  id="reminder-title"
                  placeholder="e.g. Follow up with client"
                  value={formTitle}
                  onChange={(e) => onTitleChange(e.target.value)}
                  className="pl-9 h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
                />
              </div>
            </div>

            {/* Lead ID - Only shown on create */}
            {!isEdit && (
              <div className="flex flex-col gap-1.5">
                <Label 
                  htmlFor="reminder-lead" 
                  className="text-xs font-semibold text-gray-500 uppercase tracking-wide"
                >
                  Select Lead *
                </Label>
                <Select
                  value={formLeadId}
                  onValueChange={onLeadIdChange}
                >
                  <SelectTrigger className="h-9 border-[#e2e6f0] rounded-lg text-sm bg-white">
                    <SelectValue placeholder="Choose a lead" />
                  </SelectTrigger>
                  <SelectContent>
                    {leadOptions.length === 0 ? (
                      <div className="px-2 py-3 text-xs text-gray-400 text-center">
                        No leads available
                      </div>
                    ) : (
                      leadOptions.map((lead) => (
                        <SelectItem key={lead.id} value={lead.id}>
                          <div className="flex flex-col">
                            <span className="font-medium">{lead.title}</span>
                            {lead.contactName && (
                              <span className="text-xs text-gray-400">{lead.contactName}</span>
                            )}
                          </div>
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Date & Time Section */}
            <div className="border-t pt-4 mt-2">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Schedule</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label 
                    htmlFor="reminder-date" 
                    className="text-xs font-semibold text-gray-500 uppercase tracking-wide"
                  >
                    Date *
                  </Label>
                  <div className="relative">
                    <Calendar className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      required
                      id="reminder-date"
                      type="date"
                      value={formRemindDate}
                      onChange={(e) => onRemindDateChange(e.target.value)}
                      min={new Date().toISOString().split("T")[0]}
                      className="pl-9 h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label 
                    htmlFor="reminder-time" 
                    className="text-xs font-semibold text-gray-500 uppercase tracking-wide"
                  >
                    Time *
                  </Label>
                  <div className="relative">
                    <Clock className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      required
                      id="reminder-time"
                      type="time"
                      value={formRemindTime}
                      onChange={(e) => onRemindTimeChange(e.target.value)}
                      className="pl-9 h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="flex flex-col gap-1.5">
              <Label 
                htmlFor="reminder-description" 
                className="text-xs font-semibold text-gray-500 uppercase tracking-wide"
              >
                Description
              </Label>
              <div className="relative">
                <FileText className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
                <Textarea
                  id="reminder-description"
                  placeholder="e.g. Discuss pricing and contract terms"
                  value={formDescription}
                  onChange={(e) => onDescriptionChange(e.target.value)}
                  className="pl-9 min-h-[80px] border-[#e2e6f0] rounded-lg text-sm bg-white resize-none"
                  rows={3}
                />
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
                className="bg-black hover:bg-zinc-800 text-white rounded-lg h-9 shadow-sm cursor-pointer"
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
