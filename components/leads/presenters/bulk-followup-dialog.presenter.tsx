"use client";

import { useState } from "react";
import { Calendar } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface BulkFollowUpDialogPresenterProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  selectedCount: number;
  onSetFollowUp: (date: string, time: string) => void;
  isSetting?: boolean;
}

export function BulkFollowUpDialogPresenter({
  isOpen,
  onOpenChange,
  selectedCount,
  onSetFollowUp,
  isSetting = false,
}: BulkFollowUpDialogPresenterProps) {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const handleSet = () => {
    if (!date || !time) return;
    onSetFollowUp(date, time);
    setDate("");
    setTime("");
  };

  const handleCancel = () => {
    setDate("");
    setTime("");
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Set Follow-Up
          </DialogTitle>
          <DialogDescription>
            Set follow-up date and time for {selectedCount} selected lead{selectedCount !== 1 ? "s" : ""}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="followup-date">Date</Label>
            <Input
              id="followup-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              min={new Date().toISOString().split("T")[0]}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="followup-time">Time</Label>
            <Input
              id="followup-time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </div>

          {date && time && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-900">
                Follow-up will be set for{" "}
                <span className="font-semibold">
                  {new Date(date).toLocaleDateString("en-US", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}{" "}
                  at {time}
                </span>
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            disabled={isSetting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSet}
            disabled={isSetting || !date || !time}
          >
            {isSetting ? "Setting..." : "Set Follow-Up"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
