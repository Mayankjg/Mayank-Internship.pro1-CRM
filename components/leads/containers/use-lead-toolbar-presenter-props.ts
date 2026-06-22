import type { LeadToolbarPresenterProps } from "../presenters/lead-toolbar.presenter";

interface UseLeadToolbarPresenterPropsOptions {
  activeTab: LeadToolbarPresenterProps["activeTab"];
  onTabChange: LeadToolbarPresenterProps["onTabChange"];
  tabCounts: LeadToolbarPresenterProps["tabCounts"];
  searchValue: LeadToolbarPresenterProps["searchValue"];
  onSearchChange: LeadToolbarPresenterProps["onSearchChange"];
  filters: LeadToolbarPresenterProps["filters"];
  onFilterChange: LeadToolbarPresenterProps["onFilterChange"];
  onClearFilters: LeadToolbarPresenterProps["onClearFilters"];
  productOptions: LeadToolbarPresenterProps["productOptions"];
  assignedToOptions: LeadToolbarPresenterProps["assignedToOptions"];
  hasSelectedLeads: LeadToolbarPresenterProps["hasSelectedLeads"];
  onAssignClick: LeadToolbarPresenterProps["onAssignClick"];
  onTransferClick: LeadToolbarPresenterProps["onTransferClick"];
  onAddTagClick: LeadToolbarPresenterProps["onAddTagClick"];
  onChangeStageClick: LeadToolbarPresenterProps["onChangeStageClick"];
  onSetFollowUpClick: LeadToolbarPresenterProps["onSetFollowUpClick"];
  onVoidClick: LeadToolbarPresenterProps["onVoidClick"];
  onAddLeadClick: LeadToolbarPresenterProps["onAddLeadClick"];
}

export function useLeadToolbarPresenterProps(
  options: UseLeadToolbarPresenterPropsOptions
): LeadToolbarPresenterProps {
  return options;
}
