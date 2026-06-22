"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export interface VoidLeadDialogPresenterProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (reason: string) => void;
  isVoiding?: boolean;
  leadName?: string;
}

export function VoidLeadDialogPresenter({
  isOpen,
  onOpenChange,
  onConfirm,
  isVoiding = false,
  leadName = "this lead",
}: VoidLeadDialogPresenterProps) {

  const DEFAULT_VOID_REASON = "Lead marked as void (reason not specified)";
  const [reason, setReason] = useState(DEFAULT_VOID_REASON);
  const handleConfirm = () => {
    onConfirm(reason.trim() || DEFAULT_VOID_REASON);
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setReason(DEFAULT_VOID_REASON);
    }
    onOpenChange(open);
  };

  const handleCancel = () => {
    setReason(DEFAULT_VOID_REASON);
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-125">
        <DialogHeader>
          <DialogTitle>Mark Lead as Void</DialogTitle>
          <DialogDescription>
            You are about to mark <span className="font-semibold">{leadName}</span> as void.
            Please provide a reason (optional).
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="void-reason">Reason for Voiding</Label>
            <Textarea
              id="void-reason"
              placeholder="Enter reason for marking this lead as void..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
              disabled={isVoiding}
              className="resize-none"
            />
            <p className="text-xs text-muted-foreground">
              This will help track why the lead was voided.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            disabled={isVoiding}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirm}
            disabled={isVoiding}
          >
            {isVoiding ? "Voiding..." : "Mark as Void"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
