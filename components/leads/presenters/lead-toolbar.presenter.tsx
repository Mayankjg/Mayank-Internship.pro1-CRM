"use client";

import { LeadTabsPresenter } from "./lead-tabs.presenter";
import { LeadFiltersPresenter, type FilterValues } from "./lead-filters.presenter";
import { LeadActionsPresenter } from "./lead-actions.presenter";

export interface LeadToolbarPresenterProps {
  // Tabs
  activeTab: string;
  onTabChange: (tab: string) => void;
  // Filters
  searchValue: string;
  onSearchChange: (value: string) => void;
  filters: FilterValues;
  onFilterChange: (filterKey: keyof FilterValues, value: any) => void;
  onClearFilters: () => void;
  sourceOptions?: string[];
  stageOptions?: string[];
  priorityOptions?: string[];
  productOptions?: { id: string; name: string }[];
  assignedToOptions?: { id: string; name: string }[];
  // Actions
  onAssignClick?: () => void;
  onAddTagClick?: () => void;
  onChangeStageClick?: () => void;
  onSetFollowUpClick?: () => void;
  onAddToAutomationClick?: () => void;
  onMoreClick?: () => void;
  onAddLeadClick?: () => void;
}

export function LeadToolbarPresenter({
  activeTab,
  onTabChange,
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
  onAssignClick,
  onAddTagClick,
  onChangeStageClick,
  onSetFollowUpClick,
  onAddToAutomationClick,
  onMoreClick,
  onAddLeadClick,
}: LeadToolbarPresenterProps) {
  return (
    <div className="p-5 border-b border-border bg-white space-y-4">
      {/* Tabs */}
      <LeadTabsPresenter
        activeTab={activeTab}
        onTabChange={onTabChange}
      />

      {/* Filters */}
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

      {/* Actions */}
      <LeadActionsPresenter
        onAssignClick={onAssignClick}
        onAddTagClick={onAddTagClick}
        onChangeStageClick={onChangeStageClick}
        onSetFollowUpClick={onSetFollowUpClick}
        onAddToAutomationClick={onAddToAutomationClick}
        onMoreClick={onMoreClick}
        onAddLeadClick={onAddLeadClick}
      />
    </div>
  );
}
