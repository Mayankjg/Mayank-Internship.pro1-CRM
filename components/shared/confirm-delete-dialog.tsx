"use client";

import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export interface ConfirmDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  title: string;
  description: string;
  cancelLabel?: string;
  confirmLabel?: string;
  confirmingLabel?: string;
  isConfirming?: boolean;
  onCancel?: () => void;
  showIcon?: boolean;
  contentClassName?: string;
  footerClassName?: string;
}

export function ConfirmDeleteDialog({
  open,
  onOpenChange,
  onConfirm,
  title,
  description,
  cancelLabel = "Cancel",
  confirmLabel = "Delete",
  confirmingLabel = "Deleting...",
  isConfirming = false,
  onCancel,
  showIcon = true,
  contentClassName,
  footerClassName,
}: ConfirmDeleteDialogProps) {
  const handleCancel = () => {
    if (onCancel) {
      onCancel();
      return;
    }

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "sm:max-w-md bg-white border border-gray-200 p-6 rounded-2xl shadow-lg",
          contentClassName,
        )}
      >
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-red-600 flex items-center gap-2">
            {showIcon && <Trash2 className="h-5 w-5" />}
            {title}
          </DialogTitle>
          <DialogDescription className="text-gray-500 text-sm">
            {description}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className={cn("gap-2", footerClassName)}>
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            disabled={isConfirming}
            className="rounded-lg h-9 border-gray-200 cursor-pointer"
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={onConfirm}
            disabled={isConfirming}
            className="rounded-lg h-9 cursor-pointer"
          >
            {isConfirming && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isConfirming ? confirmingLabel : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
