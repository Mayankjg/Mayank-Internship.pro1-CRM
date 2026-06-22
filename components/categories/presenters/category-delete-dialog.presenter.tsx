"use client";

import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";

export interface CategoryDeleteDialogPresenterProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isDeleting?: boolean;
}

export function CategoryDeleteDialogPresenter({
  isOpen,
  onOpenChange,
  onConfirm,
  isDeleting = false,
}: CategoryDeleteDialogPresenterProps) {
  return (
    <ConfirmDeleteDialog
      open={isOpen}
      onOpenChange={onOpenChange}
      onConfirm={onConfirm}
      isConfirming={isDeleting}
      title="Delete Category"
      description="Are you sure you want to delete this category? This action cannot be undone."
    />
  );
}
