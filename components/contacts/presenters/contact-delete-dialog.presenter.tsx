"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

export interface ContactDeleteDialogPresenterProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function ContactDeleteDialogPresenter({
  isOpen,
  onOpenChange,
  onConfirm,
}: ContactDeleteDialogPresenterProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white border border-[#e2e6f0] p-6 rounded-2xl sm:max-w-md w-full shadow-lg">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-lg font-bold text-red-600 flex items-center gap-1.5">
            <Trash2 className="h-5 w-5" /> Delete Contact
          </DialogTitle>
          <DialogDescription className="text-gray-500 text-sm mt-2">
            Are you sure you want to delete this contact? This action is permanent and cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="rounded-lg h-9 border-[#e2e6f0]"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={onConfirm}
            className="bg-red-600 hover:bg-red-700 text-white rounded-lg h-9 shadow-sm"
          >
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
