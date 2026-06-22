import { useLeadStore } from "@/stores/lead-store";
import type { BulkAssignDialogPresenterProps } from "../presenters/bulk-assign-dialog.presenter";
import type { BulkFollowUpDialogPresenterProps } from "../presenters/bulk-followup-dialog.presenter";
import type { BulkTransferDialogPresenterProps } from "../presenters/bulk-transfer-dialog.presenter";
import type { BulkStageDialogPresenterProps } from "../presenters/bulk-stage-dialog.presenter";
import type { BulkTagDialogPresenterProps } from "../presenters/bulk-tag-dialog.presenter";
import type { VoidLeadDialogPresenterProps } from "../presenters/void-lead-dialog.presenter";

interface UseLeadBulkDialogPropsOptions {
  teamMembers: BulkAssignDialogPresenterProps["teamMembers"];
  tagOptions: BulkTagDialogPresenterProps["tagOptions"];
  selectedCount: number;
  onAssign: BulkAssignDialogPresenterProps["onAssign"];
  onTransfer: BulkTransferDialogPresenterProps["onTransfer"];
  onChangeStage: BulkStageDialogPresenterProps["onChangeStage"];
  onAddTag: BulkTagDialogPresenterProps["onAddTag"];
  onSetFollowUp: BulkFollowUpDialogPresenterProps["onSetFollowUp"];
  onVoid: VoidLeadDialogPresenterProps["onConfirm"];
  isProcessing: boolean;
}

export function useLeadBulkDialogProps({
  teamMembers,
  tagOptions,
  selectedCount,
  onAssign,
  onTransfer,
  onChangeStage,
  onAddTag,
  onSetFollowUp,
  onVoid,
  isProcessing,
}: UseLeadBulkDialogPropsOptions) {
  const {
    isBulkAssignOpen,
    isBulkTransferOpen,
    isBulkTagOpen,
    isBulkStageOpen,
    isBulkFollowUpOpen,
    isBulkVoidOpen,
    setIsBulkAssignOpen,
    setIsBulkTransferOpen,
    setIsBulkTagOpen,
    setIsBulkStageOpen,
    setIsBulkFollowUpOpen,
    setIsBulkVoidOpen,
  } = useLeadStore();

  const selectedLeadLabel = `${selectedCount} selected lead${selectedCount !== 1 ? "s" : ""}`;

  return {
    assignDialogProps: {
      isOpen: isBulkAssignOpen,
      onOpenChange: setIsBulkAssignOpen,
      teamMembers,
      selectedCount,
      onAssign,
      isAssigning: isProcessing,
    },
    transferDialogProps: {
      isOpen: isBulkTransferOpen,
      onOpenChange: setIsBulkTransferOpen,
      teamMembers,
      selectedCount,
      onTransfer,
      isTransferring: isProcessing,
    },
    stageDialogProps: {
      isOpen: isBulkStageOpen,
      onOpenChange: setIsBulkStageOpen,
      selectedCount,
      onChangeStage,
      isChanging: isProcessing,
    },
    tagDialogProps: {
      isOpen: isBulkTagOpen,
      onOpenChange: setIsBulkTagOpen,
      selectedCount,
      onAddTag,
      tagOptions,
      isAdding: isProcessing,
    },
    followUpDialogProps: {
      isOpen: isBulkFollowUpOpen,
      onOpenChange: setIsBulkFollowUpOpen,
      selectedCount,
      onSetFollowUp,
      isSetting: isProcessing,
    },
    voidDialogProps: {
      isOpen: isBulkVoidOpen,
      onOpenChange: setIsBulkVoidOpen,
      onConfirm: onVoid,
      isVoiding: isProcessing,
      leadName: selectedLeadLabel,
    },
  } satisfies {
    assignDialogProps: BulkAssignDialogPresenterProps;
    transferDialogProps: BulkTransferDialogPresenterProps;
    stageDialogProps: BulkStageDialogPresenterProps;
    tagDialogProps: BulkTagDialogPresenterProps;
    followUpDialogProps: BulkFollowUpDialogPresenterProps;
    voidDialogProps: VoidLeadDialogPresenterProps;
  };
}
