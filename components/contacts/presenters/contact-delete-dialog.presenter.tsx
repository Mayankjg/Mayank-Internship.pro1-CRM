"use client";

import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";

export interface ContactDeleteDialogPresenterProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isDeleting?: boolean;
}

export function ContactDeleteDialogPresenter({
  isOpen,
  onOpenChange,
  onConfirm,
  isDeleting = false,
}: ContactDeleteDialogPresenterProps) {
  return (
    <ConfirmDeleteDialog
      open={isOpen}
      onOpenChange={onOpenChange}
      onConfirm={onConfirm}
      isConfirming={isDeleting}
      title="Delete Contact"
      description="Are you sure you want to delete this contact? This action is permanent and cannot be undone."
    />
  );
}
