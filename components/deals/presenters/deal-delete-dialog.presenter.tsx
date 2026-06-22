"use client";

import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";

interface DealDeleteDialogPresenterProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isDeleting?: boolean;
}

export function DealDeleteDialogPresenter({
  isOpen,
  onOpenChange,
  onConfirm,
  isDeleting = false,
}: DealDeleteDialogPresenterProps) {
  return (
    <ConfirmDeleteDialog
      open={isOpen}
      onOpenChange={onOpenChange}
      onConfirm={onConfirm}
      isConfirming={isDeleting}
      title="Delete Deal"
      description="Are you sure you want to delete this deal? This action cannot be undone. The deal will be moved to the trash list."
    />
  );
}
