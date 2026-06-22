"use client";

import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";

interface TagDeleteDialogPresenterProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  onCancel: () => void;
  isDeleting?: boolean;
}

export function TagDeleteDialogPresenter({
  isOpen,
  onOpenChange,
  onConfirm,
  onCancel,
  isDeleting = false,
}: TagDeleteDialogPresenterProps) {
  return (
    <ConfirmDeleteDialog
      open={isOpen}
      onOpenChange={onOpenChange}
      onConfirm={onConfirm}
      onCancel={onCancel}
      isConfirming={isDeleting}
      title="Delete Tag"
      description="Are you sure you want to delete this tag? This action cannot be undone. The tag will be removed from all leads and contacts."
    />
  );
}
