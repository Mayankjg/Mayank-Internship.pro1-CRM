"use client";

import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";

export interface ReminderDeleteDialogPresenterProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isDeleting?: boolean;
}

export function ReminderDeleteDialogPresenter({
  isOpen,
  onOpenChange,
  onConfirm,
  isDeleting = false,
}: ReminderDeleteDialogPresenterProps) {
  return (
    <ConfirmDeleteDialog
      open={isOpen}
      onOpenChange={onOpenChange}
      onConfirm={onConfirm}
      isConfirming={isDeleting}
      title="Delete Reminder"
      description="This reminder will be permanently deleted. This action cannot be undone."
      contentClassName="sm:max-w-sm"
    />
  );
}
