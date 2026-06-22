import {
  useBulkLeadAction,
  useBulkTransferLeads,
  useCreateLead,
  useDeleteLead,
  useRestoreLead,
  useTransferLead,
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
  const transferLead = useTransferLead(orgId);
  const bulkTransferLeads = useBulkTransferLeads(orgId);

  return {
    createLead,
    updateLead,
    voidLead,
    restoreLead,
    deleteLead,
    bulkLeadAction,
    transferLead,
    bulkTransferLeads,
  };
}
