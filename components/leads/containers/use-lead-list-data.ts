import { useLeads } from "@/hooks/use-lead";
import { useLeadStore } from "@/stores/lead-store";
import { useLeadListQueryParams } from "./use-lead-list-query-params";

interface UseLeadListDataOptions {
  orgId: string;
}

export function useLeadListData({ orgId }: UseLeadListDataOptions) {
  const {
    activeTab,
    searchValue,
    filters,
    currentPage,
    itemsPerPage,
  } = useLeadStore();

  const apiParams = useLeadListQueryParams({
    activeTab,
    searchValue,
    filters,
    currentPage,
    itemsPerPage,
  });

  const leadsQuery = useLeads(orgId, apiParams);
  const leads = leadsQuery.data?.leads ?? [];
  const pagination = leadsQuery.data?.pagination;
  const filteredLeads = leads;

  return {
    activeTab,
    searchValue,
    filters,
    currentPage,
    itemsPerPage,
    filteredLeads,
    pagination,
    isLoading: leadsQuery.isLoading,
    isFetching: leadsQuery.isFetching,
    totalPages: pagination?.total_pages ?? 1,
    tabCounts: leadsQuery.data?.tab_counts,
    scope: leadsQuery.data?.scope ?? null,
  };
}
