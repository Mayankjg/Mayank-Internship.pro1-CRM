"use client";

import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";

interface TaskDeleteDialogPresenterProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isDeleting?: boolean;
}

export function TaskDeleteDialogPresenter({
  isOpen,
  onOpenChange,
  onConfirm,
  isDeleting = false,
}: TaskDeleteDialogPresenterProps) {
  return (
    <ConfirmDeleteDialog
      open={isOpen}
      onOpenChange={onOpenChange}
      onConfirm={onConfirm}
      isConfirming={isDeleting}
      title="Delete Task"
      description="Are you sure you want to delete this task? This action cannot be undone."
      footerClassName="mt-4 border-t pt-4"
    />
  );
}
