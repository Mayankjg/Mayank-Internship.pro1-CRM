"use client";

import { LeadTabsPresenter, type LeadTabCounts } from "./lead-tabs.presenter";
import { LeadFiltersPresenter, type FilterValues } from "./lead-filters.presenter";
import { LeadActionsPresenter } from "./lead-actions.presenter";

export interface LeadToolbarPresenterProps {
  // Tabs
  activeTab: string;
  onTabChange: (tab: string) => void;
  tabCounts: LeadTabCounts;
  // Filters
  searchValue: string;
  onSearchChange: (value: string) => void;
  filters: FilterValues;
  onFilterChange: (filterKey: keyof FilterValues, value: FilterValues[keyof FilterValues]) => void;
  onClearFilters: () => void;
  sourceOptions?: string[];
  stageOptions?: string[];
  priorityOptions?: string[];
  productOptions?: { id: string; name: string }[];
  assignedToOptions?: { id: string; name: string }[];
  // Actions
  hasSelectedLeads?: boolean;
  onAssignClick?: () => void;
  onTransferClick?: () => void;
  onAddTagClick?: () => void;
  onChangeStageClick?: () => void;
  onSetFollowUpClick?: () => void;
  onVoidClick?: () => void;
  onAddLeadClick?: () => void;
}

export function LeadToolbarPresenter({
  activeTab,
  onTabChange,
  tabCounts,
  searchValue,
  onSearchChange,
  filters,
  onFilterChange,
  onClearFilters,
  sourceOptions,
  stageOptions,
  priorityOptions,
  productOptions,
  assignedToOptions,
  hasSelectedLeads = false,
  onAssignClick,
  onTransferClick,
  onAddTagClick,
  onChangeStageClick,
  onSetFollowUpClick,
  onVoidClick,
  onAddLeadClick,
}: LeadToolbarPresenterProps) {
  return (
    <div className="p-5 border-b border-border bg-white space-y-4">
      {/* Tabs */}
      <LeadTabsPresenter
        activeTab={activeTab}
        onTabChange={onTabChange}
        counts={tabCounts}
        onAddLeadClick={onAddLeadClick}
      />

      {/* Filters + Add Lead button (same row) */}
      <LeadFiltersPresenter
        searchValue={searchValue}
        onSearchChange={onSearchChange}
        filters={filters}
        onFilterChange={onFilterChange}
        onClearFilters={onClearFilters}
        sourceOptions={sourceOptions}
        stageOptions={stageOptions}
        priorityOptions={priorityOptions}
        productOptions={productOptions}
        assignedToOptions={assignedToOptions}
      />

      {/* Bulk Actions */}
      <LeadActionsPresenter
        hasSelectedLeads={hasSelectedLeads}
        onAssignClick={onAssignClick}
        onTransferClick={onTransferClick}
        onAddTagClick={onAddTagClick}
        onChangeStageClick={onChangeStageClick}
        onSetFollowUpClick={onSetFollowUpClick}
        onVoidClick={onVoidClick}
      />
    </div>
  );
}
