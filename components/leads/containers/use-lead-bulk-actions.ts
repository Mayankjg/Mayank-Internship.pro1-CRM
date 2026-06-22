import { toast } from "sonner";
import { useLeadStore } from "@/stores/lead-store";
import type { UILeadListItem } from "@/types";
import type { LeadStatus } from "@/types/lead/lead.constants";
import type { useBulkLeadAction, useBulkTransferLeads } from "@/hooks/use-lead";

type BulkLeadActionMutation = ReturnType<typeof useBulkLeadAction>;
type BulkTransferLeadsMutation = ReturnType<typeof useBulkTransferLeads>;

interface UseLeadBulkActionsOptions {
  filteredLeads: UILeadListItem[];
  hasSelectedLeads: boolean;
  bulkLeadAction: BulkLeadActionMutation;
  bulkTransferLeads: BulkTransferLeadsMutation;
}

export function useLeadBulkActions({
  filteredLeads,
  hasSelectedLeads,
  bulkLeadAction,
  bulkTransferLeads,
}: UseLeadBulkActionsOptions) {
  const {
    selectedRows,
    selectAllAcrossPages,
    setSelectAll,
    setIsBulkAssignOpen,
    setIsBulkTransferOpen,
    setIsBulkTagOpen,
    setIsBulkStageOpen,
    setIsBulkFollowUpOpen,
    setIsBulkVoidOpen,
  } = useLeadStore();

  const getSelectedLeadIds = (): string[] =>
    selectAllAcrossPages
      ? filteredLeads.map((lead) => lead.id)
      : Object.keys(selectedRows).filter((id) => selectedRows[id]);

  const requireSelection = (): boolean => {
    if (hasSelectedLeads) return true;
    toast.error("Please select at least one lead");
    return false;
  };

  const handleBulkAssignClick = () => {
    if (!requireSelection()) return;
    setIsBulkAssignOpen(true);
  };

  const handleBulkTransferClick = () => {
    if (!requireSelection()) return;
    setIsBulkTransferOpen(true);
  };

  const handleBulkAddTagClick = () => {
    if (!requireSelection()) return;
    setIsBulkTagOpen(true);
  };

  const handleBulkChangeStageClick = () => {
    if (!requireSelection()) return;
    setIsBulkStageOpen(true);
  };

  const handleBulkSetFollowUpClick = () => {
    if (!requireSelection()) return;
    setIsBulkFollowUpOpen(true);
  };

  const handleBulkVoidClick = () => {
    if (!requireSelection()) return;
    setIsBulkVoidOpen(true);
  };

  const handleBulkAssign = async (memberId: string | null) => {
    const leadIds = getSelectedLeadIds();
    try {
      await bulkLeadAction.mutateAsync({
        lead_ids: leadIds,
        action: "assign",
        assigned_to: memberId,
      });
      setIsBulkAssignOpen(false);
      setSelectAll(false);
    } catch (error) {
      console.error("Failed to bulk assign leads:", error);
    }
  };

  const handleBulkTransfer = async (
    memberId: string | null,
    context?: { transfer_reason?: string; transfer_note?: string }
  ) => {
    if (!memberId) {
      toast.error("Please select a transfer owner");
      return;
    }

    const leadIds = getSelectedLeadIds();
    try {
      await bulkTransferLeads.mutateAsync({
        lead_ids: leadIds,
        assigned_to: memberId,
        ...(context?.transfer_reason ? { transfer_reason: context.transfer_reason } : {}),
        ...(context?.transfer_note ? { transfer_note: context.transfer_note } : {}),
      });
      setIsBulkTransferOpen(false);
      setSelectAll(false);
    } catch (error) {
      console.error("Failed to bulk transfer leads:", error);
    }
  };

  const handleBulkChangeStage = async (stage: string) => {
    const leadIds = getSelectedLeadIds();
    try {
      await bulkLeadAction.mutateAsync({
        lead_ids: leadIds,
        action: "change_stage",
        stage: stage as LeadStatus,
      });
      setIsBulkStageOpen(false);
      setSelectAll(false);
    } catch (error) {
      console.error("Failed to bulk change stage:", error);
    }
  };

  const handleBulkAddTag = async (tagIds: string[]) => {
    const leadIds = getSelectedLeadIds();

    try {
      await Promise.all(
        tagIds.map((tagId) =>
          bulkLeadAction.mutateAsync({
            lead_ids: leadIds,
            action: "add_tag",
            tag_id: tagId,
          })
        )
      );

      setIsBulkTagOpen(false);
      setSelectAll(false);
    } catch (error) {
      console.error("Failed to bulk add tags:", error);
      toast.error("Failed to add tags. Please try again.");
    }
  };

  const handleBulkSetFollowUp = async (date: string, time: string) => {
    const leadIds  = getSelectedLeadIds();
    const remindAt = new Date(`${date}T${time}:00`).toISOString();

    try {
      await bulkLeadAction.mutateAsync({
        lead_ids: leadIds,
        action: "set_reminder",
        reminder: {
          title: "Follow-Up",
          remind_at: remindAt,
        },
      });
      setIsBulkFollowUpOpen(false);
      setSelectAll(false);
    } catch (error) {
      console.error("Failed to bulk set follow-up:", error);
      toast.error("Failed to set follow-up. Please try again.");
    }
  };

  const handleBulkVoid = async (reason: string) => {
    const leadIds = getSelectedLeadIds();

    try {
      await bulkLeadAction.mutateAsync({
        lead_ids: leadIds,
        action: "void",
        ...(reason ? { reason } : {}),
      });
      setIsBulkVoidOpen(false);
      setSelectAll(false);
    } catch (error) {
      console.error("Failed to bulk void leads:", error);
    }
  };

  return {
    handleBulkAssignClick,
    handleBulkTransferClick,
    handleBulkAddTagClick,
    handleBulkChangeStageClick,
    handleBulkSetFollowUpClick,
    handleBulkVoidClick,
    handleBulkAssign,
    handleBulkTransfer,
    handleBulkChangeStage,
    handleBulkAddTag,
    handleBulkSetFollowUp,
    handleBulkVoid,
    isProcessing: bulkLeadAction.isProcessing || bulkTransferLeads.isTransferring,
  };
}
