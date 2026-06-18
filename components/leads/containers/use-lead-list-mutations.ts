import {
  useBulkLeadAction,
  useCreateLead,
  useDeleteLead,
  useRestoreLead,
  useUpdateLead,
  useVoidLead,
} from "@/hooks/use-lead";

interface UseLeadListMutationsOptions {
  orgId: string;
}

export function useLeadListMutations({ orgId }: UseLeadListMutationsOptions) {
  const createLead = useCreateLead(orgId);
  const updateLead = useUpdateLead(orgId);
  const voidLead = useVoidLead(orgId);
  const restoreLead = useRestoreLead(orgId);
  const deleteLead = useDeleteLead(orgId);
  const bulkLeadAction = useBulkLeadAction(orgId);

  return {
    createLead,
    updateLead,
    voidLead,
    restoreLead,
    deleteLead,
    bulkLeadAction,
  };
}
