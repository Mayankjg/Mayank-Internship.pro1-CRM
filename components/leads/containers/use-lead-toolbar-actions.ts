import { useLeadStore } from "@/stores/lead-store";
import type { FilterValues } from "../presenters/lead-filters.presenter";

export function useLeadToolbarActions() {
  const {
    setActiveTab,
    setSearchValue,
    setFilters,
    resetFilters,
    setCurrentPage,
    setItemsPerPage,
  } = useLeadStore();

  const handlePageChange = (page: number) => setCurrentPage(page);

  const handleItemsPerPageChange = (items: number) => {
    setItemsPerPage(items);
    setCurrentPage(1);
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setCurrentPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearchValue(value);
    setCurrentPage(1);
  };

  const handleFilterChange = (
    filterKey: keyof FilterValues,
    value: FilterValues[keyof FilterValues]
  ) => {
    setFilters((prev) => ({ ...prev, [filterKey]: value }));
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    resetFilters();
    setCurrentPage(1);
  };

  return {
    handlePageChange,
    handleItemsPerPageChange,
    handleTabChange,
    handleSearchChange,
    handleFilterChange,
    handleClearFilters,
  };
}
