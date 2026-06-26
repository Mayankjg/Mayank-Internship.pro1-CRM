"use client";

import { ReminderTabsPresenter, type ReminderTabCounts } from "@/components/reminder/presenters/reminder-tabs.presenter";
import { ReminderFiltersPresenter, type ReminderFilterValues } from "@/components/reminder/presenters/reminder-filters-compact.presenter";

export interface ReminderToolbarPresenterProps {
  // Tabs
  activeTab: string;
  onTabChange: (tab: string) => void;
  tabCounts: ReminderTabCounts;
  // Search & Filters
  searchValue: string;
  onSearchChange: (value: string) => void;
  filters: ReminderFilterValues;
  onFilterChange: (filterKey: keyof ReminderFilterValues, value: ReminderFilterValues[keyof ReminderFilterValues]) => void;
  onClearFilters: () => void;
  // Filter options
  members: { id: string; name: string }[];
  // Actions
  onAddReminderClick?: () => void;
}

export function ReminderToolbarPresenter({
  activeTab,
  onTabChange,
  tabCounts,
  searchValue,
  onSearchChange,
  filters,
  onFilterChange,
  onClearFilters,
  members,
  onAddReminderClick,
}: ReminderToolbarPresenterProps) {
  return (
    <div className="p-5 border-b border-border bg-white space-y-4">
      {/* Tabs */}
      <ReminderTabsPresenter
        activeTab={activeTab}
        onTabChange={onTabChange}
        counts={tabCounts}
        onAddReminderClick={onAddReminderClick}
      />

      {/* Search + Filters */}
      <ReminderFiltersPresenter
        searchValue={searchValue}
        onSearchChange={onSearchChange}
        filters={filters}
        onFilterChange={onFilterChange}
        onClearFilters={onClearFilters}
        members={members}
      />
    </div>
  );
}
