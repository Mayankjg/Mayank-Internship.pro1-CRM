import { useRouter } from "next/navigation";
import type {
  useDeleteLead,
  useRestoreLead,
  useTransferLead,
  useUpdateLead,
  useVoidLead,
} from "@/hooks/use-lead";
import type { UILeadListItem } from "@/types";

type UpdateLeadMutation = ReturnType<typeof useUpdateLead>;
type TransferLeadMutation = ReturnType<typeof useTransferLead>;
type VoidLeadMutation = ReturnType<typeof useVoidLead>;
type RestoreLeadMutation = ReturnType<typeof useRestoreLead>;
type DeleteLeadMutation = ReturnType<typeof useDeleteLead>;

interface UseLeadRowActionsOptions {
  updateLead: UpdateLeadMutation;
  transferLead: TransferLeadMutation;
  voidLead: VoidLeadMutation;
  restoreLead: RestoreLeadMutation;
  deleteLead: DeleteLeadMutation;
}

export function useLeadRowActions({
  updateLead,
  transferLead,
  voidLead,
  restoreLead,
  deleteLead,
}: UseLeadRowActionsOptions) {
  const router = useRouter();

  const handleEditLead = () => {
    /* TODO */
  };

  const handleDeleteLead = () => {
    /* TODO */
  };

  const handleRowClick = (lead: UILeadListItem) => {
    router.push(`/leads/${lead.id}`);
  };

  const handleAssignLead = async (leadId: string, memberId: string | null): Promise<void> => {
    if (!memberId) {
      await updateLead
        .mutateAsync({ id: leadId, payload: { assigned_to: null } })
        .catch((error) => console.error("Failed to unassign lead:", error));
      return;
    }

    await transferLead
      .mutateAsync({ leadId, payload: { assigned_to: memberId } })
      .catch((error) => console.error("Failed to transfer lead:", error));
  };

  const handleVoidLead = (leadId: string, reason?: string): Promise<void> =>
    voidLead
      .mutateAsync({ leadId, payload: reason ? { reason } : undefined })
      .then(() => void 0)
      .catch((error) => console.error("Failed to void lead:", error));

  const handleRestoreLead = (leadId: string): Promise<void> =>
    restoreLead
      .mutateAsync(leadId)
      .then(() => void 0)
      .catch((error) => console.error("Failed to restore lead:", error));

  const handleDeleteForever = (leadId: string): Promise<void> =>
    deleteLead
      .mutateAsync(leadId)
      .then(() => void 0)
      .catch((error) => console.error("Failed to permanently delete lead:", error));

  return {
    handleEditLead,
    handleDeleteLead,
    handleRowClick,
    handleAssignLead,
    handleVoidLead,
    handleRestoreLead,
    handleDeleteForever,
  };
}
