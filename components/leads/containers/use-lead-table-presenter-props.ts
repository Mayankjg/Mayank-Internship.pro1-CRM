import type { LeadTablePresenterProps } from "../presenters/lead-table.presenter";

interface UseLeadTablePresenterPropsOptions {
  leads: LeadTablePresenterProps["leads"];
  isLoading: LeadTablePresenterProps["isLoading"];
  searchQuery: LeadTablePresenterProps["searchQuery"];
  isAllSelected: LeadTablePresenterProps["isAllSelected"];
  isIndeterminate: LeadTablePresenterProps["isIndeterminate"];
  hasSelectedLeads: LeadTablePresenterProps["hasSelectedLeads"];
  selectedCount: LeadTablePresenterProps["selectedCount"];
  totalCount: LeadTablePresenterProps["totalCount"];
  showSelectAllBanner: LeadTablePresenterProps["showSelectAllBanner"];
  showSelection: LeadTablePresenterProps["showSelection"];
  onSelectAllChange: LeadTablePresenterProps["onSelectAllChange"];
  onSelectAllAcrossPages: LeadTablePresenterProps["onSelectAllAcrossPages"];
  onCheckboxChange: LeadTablePresenterProps["onCheckboxChange"];
  isLeadSelected: LeadTablePresenterProps["isLeadSelected"];
  onEditClick: LeadTablePresenterProps["onEditClick"];
  onDeleteClick: LeadTablePresenterProps["onDeleteClick"];
  onRowClick: LeadTablePresenterProps["onRowClick"];
  onAssignLead: LeadTablePresenterProps["onAssignLead"];
  onTransferLead: LeadTablePresenterProps["onTransferLead"];
  onVoidLead: LeadTablePresenterProps["onVoidLead"];
  onRestoreLead: LeadTablePresenterProps["onRestoreLead"];
  onDeleteForever: LeadTablePresenterProps["onDeleteForever"];
  isVoidedTab: LeadTablePresenterProps["isVoidedTab"];
  isVoiding: LeadTablePresenterProps["isVoiding"];
  isRestoring: LeadTablePresenterProps["isRestoring"];
  isDeleting: LeadTablePresenterProps["isDeleting"];
  teamMembers: LeadTablePresenterProps["teamMembers"];
  isAssigning: LeadTablePresenterProps["isAssigning"];
  dateMode: LeadTablePresenterProps["dateMode"];
  onAddClick: LeadTablePresenterProps["onAddClick"];
  currentPage: LeadTablePresenterProps["currentPage"];
  totalPages: LeadTablePresenterProps["totalPages"];
  itemsPerPage: LeadTablePresenterProps["itemsPerPage"];
  onPageChange: LeadTablePresenterProps["onPageChange"];
  onItemsPerPageChange: LeadTablePresenterProps["onItemsPerPageChange"];
}

export function useLeadTablePresenterProps(
  options: UseLeadTablePresenterPropsOptions
): LeadTablePresenterProps {
  return options;
}

