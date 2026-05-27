"use client";

import { useState, useMemo } from "react";
import { useLeadStore } from "@/stores/lead-store";
import { LeadTablePresenter } from "../presenters/lead-table.presenter";
import { LeadToolbarPresenter } from "../presenters/lead-toolbar.presenter";
import { sampleLeads } from "@/mocks/leads";
import type { Lead } from "@/types/lead";

export function LeadListContainer() {
  const [leads] = useState<Lead[]>(sampleLeads);
  const [isLoading] = useState(false);
  
  // Toolbar state
  const [activeTab, setActiveTab] = useState("All");
  const [searchValue, setSearchValue] = useState("");
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);
  const totalItems = sampleLeads.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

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

  const selectedCount = useMemo(
    () => getSelectedCount(leads.length),
    [selectedRows, selectAllAcrossPages, leads.length, getSelectedCount]
  );

  const hasSelectedLeads = useMemo(
    () => selectAllAcrossPages || Object.values(selectedRows).some((v) => v === true),
    [selectAllAcrossPages, selectedRows]
  );

  const isAllSelected = useMemo(() => {
    if (leads.length === 0) return false;
    if (selectAllAcrossPages) return true;
    return leads.every((lead) => selectedRows[lead.id] === true);
  }, [leads, selectedRows, selectAllAcrossPages]);

  const isIndeterminate = useMemo(() => {
    if (selectAllAcrossPages) return false;
    const selectedOnPage = leads.filter((lead) => selectedRows[lead.id] === true).length;
    return selectedOnPage > 0 && selectedOnPage < leads.length;
  }, [leads, selectedRows, selectAllAcrossPages]);

  const showSelectAllBanner = useMemo(() => {
    return selectAll && !selectAllAcrossPages && isAllSelected;
  }, [selectAll, selectAllAcrossPages, isAllSelected]);

  // Selection handlers
  const handleSelectAllChange = (checked: boolean) => {
    if (checked) {
      setSelectAll(true, leads);
    } else {
      setSelectAll(false);
    }
  };

  const handleSelectAllAcrossPages = () => {
    setSelectAllAcrossPages(true);
  };

  const handleCheckboxChange = (leadId: number, checked: boolean) => {
    toggleRowSelection(leadId, checked);
  };

  // Action handlers
  const handleEditLead = (lead: Lead) => {
    console.log("Edit lead:", lead);
  };

  const handleDeleteLead = (lead: Lead) => {
    console.log("Delete lead:", lead);
  };

  const handleRowClick = (lead: Lead) => {
    console.log("Row clicked:", lead);
  };

  // Pagination handlers
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleItemsPerPageChange = (items: number) => {
    setItemsPerPage(items);
    setCurrentPage(1);
  };

  // Toolbar handlers
  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    console.log("Tab changed:", tab);
  };

  const handleSearchChange = (value: string) => {
    setSearchValue(value);
    console.log("Search:", value);
  };

  const handleFilterClick = (filter: string) => {
    console.log("Filter clicked:", filter);
  };

  const handleAddLeadClick = () => {
    console.log("Add lead clicked");
  };

  return (
    <div className="bg-white border border-[#e2e6f0] overflow-hidden shadow-sm">
      {/* Toolbar */}
      <LeadToolbarPresenter
        activeTab={activeTab}
        onTabChange={handleTabChange}
        searchValue={searchValue}
        onSearchChange={handleSearchChange}
        onFilterClick={handleFilterClick}
        onAddLeadClick={handleAddLeadClick}
      />

      {/* Table */}
      <LeadTablePresenter
        leads={leads}
        isLoading={isLoading}
        isAllSelected={isAllSelected}
        isIndeterminate={isIndeterminate}
        hasSelectedLeads={hasSelectedLeads}
        selectedCount={selectedCount}
        totalCount={leads.length}
        showSelectAllBanner={showSelectAllBanner}
        onSelectAllChange={handleSelectAllChange}
        onSelectAllAcrossPages={handleSelectAllAcrossPages}
        onCheckboxChange={handleCheckboxChange}
        isLeadSelected={isLeadSelected}
        onEditClick={handleEditLead}
        onDeleteClick={handleDeleteLead}
        onRowClick={handleRowClick}
        currentPage={currentPage}
        totalPages={totalPages}
        itemsPerPage={itemsPerPage}
        onPageChange={handlePageChange}
        onItemsPerPageChange={handleItemsPerPageChange}
      />
    </div>
  );
}
