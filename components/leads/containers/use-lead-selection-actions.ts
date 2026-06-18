import { useMemo } from "react";
import { useLeadStore } from "@/stores/lead-store";
import type { UILeadListItem } from "@/types";

interface UseLeadSelectionActionsOptions {
  filteredLeads: UILeadListItem[];
}

export function useLeadSelectionActions({
  filteredLeads,
}: UseLeadSelectionActionsOptions) {
  const {
    selectedRows,
    selectAll,
    selectAllAcrossPages,
    toggleRowSelection,
    setSelectAll,
    setSelectAllAcrossPages,
    getSelectedCount,
    isLeadSelected,
  } = useLeadStore();

  const selectedCount = getSelectedCount(filteredLeads.length);

  const hasSelectedLeads = useMemo(
    () => selectAllAcrossPages || Object.values(selectedRows).some(Boolean),
    [selectAllAcrossPages, selectedRows]
  );

  const isAllSelected = useMemo(() => {
    if (filteredLeads.length === 0) return false;
    if (selectAllAcrossPages)       return true;
    return filteredLeads.every((lead) => selectedRows[lead.id] === true);
  }, [filteredLeads, selectedRows, selectAllAcrossPages]);

  const isIndeterminate = useMemo(() => {
    if (selectAllAcrossPages) return false;
    const selectedOnPage = filteredLeads.filter((lead) => selectedRows[lead.id] === true).length;
    return selectedOnPage > 0 && selectedOnPage < filteredLeads.length;
  }, [filteredLeads, selectedRows, selectAllAcrossPages]);

  const showSelectAllBanner = useMemo(
    () => selectAll && !selectAllAcrossPages && isAllSelected,
    [selectAll, selectAllAcrossPages, isAllSelected]
  );

  const handleSelectAllChange = (checked: boolean) => {
    if (checked) {
      setSelectAll(true, filteredLeads);
      return;
    }
    setSelectAll(false);
  };

  const handleSelectAllAcrossPages = () => setSelectAllAcrossPages(true);

  const handleCheckboxChange = (leadId: string, checked: boolean) => {
    toggleRowSelection(leadId, checked);
  };

  return {
    selectedCount,
    hasSelectedLeads,
    isAllSelected,
    isIndeterminate,
    showSelectAllBanner,
    handleSelectAllChange,
    handleSelectAllAcrossPages,
    handleCheckboxChange,
    isLeadSelected,
  };
}
