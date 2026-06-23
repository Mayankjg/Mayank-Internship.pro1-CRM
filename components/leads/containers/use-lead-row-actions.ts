import { useRouter } from "next/navigation";
import type {
  useDeleteLead,
  useRestoreLead,
  useUpdateLead,
  useVoidLead,
} from "@/hooks/use-lead";
import type { UILeadListItem } from "@/types";

type UpdateLeadMutation = ReturnType<typeof useUpdateLead>;
type VoidLeadMutation = ReturnType<typeof useVoidLead>;
type RestoreLeadMutation = ReturnType<typeof useRestoreLead>;
type DeleteLeadMutation = ReturnType<typeof useDeleteLead>;

interface UseLeadRowActionsOptions {
  updateLead: UpdateLeadMutation;
  voidLead: VoidLeadMutation;
  restoreLead: RestoreLeadMutation;
  deleteLead: DeleteLeadMutation;
}

export function useLeadRowActions({
  updateLead,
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

  const handleRowClick = (lead: UILeadListItem, event: React.MouseEvent) => {
    // Ctrl+click (Windows/Linux) or Cmd+click (Mac) → open in new tab
    if (event.ctrlKey || event.metaKey) {
      window.open(`/leads/${lead.id}`, "_blank");
    } else {
      router.push(`/leads/${lead.id}`);
    }
  };

  const handleAssignLead = async (leadId: string, memberId: string | null): Promise<void> => {
    await updateLead
      .mutateAsync({ id: leadId, payload: { assigned_to: memberId } })
      .catch((error) => console.error("Failed to assign lead:", error));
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

