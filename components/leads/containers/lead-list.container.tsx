"use client";

import { useState, useMemo } from "react";
import { useLeadStore } from "@/stores/lead-store";
import { LeadTablePresenter } from "../presenters/lead-table.presenter";
import type { Lead } from "@/types/lead";

// Sample data - replace with actual API call
const sampleLeads: Lead[] = [
  {
    id: 1,
    name: "John Doe",
    email: "john@example.com",
    phone: "+1234567890",
    company: "Acme Corp",
    status: "new",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 2,
    name: "Jane Smith",
    email: "jane@example.com",
    phone: "+1234567891",
    company: "Tech Inc",
    status: "contacted",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 3,
    name: "Bob Johnson",
    email: "bob@example.com",
    phone: "+1234567892",
    company: "StartUp LLC",
    status: "qualified",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 4,
    name: "Alice Williams",
    email: "alice@example.com",
    phone: "+1234567893",
    company: "Innovation Labs",
    status: "converted",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 5,
    name: "Charlie Brown",
    email: "charlie@example.com",
    phone: "+1234567894",
    company: "Digital Solutions",
    status: "lost",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export function LeadListContainer() {
  const [leads] = useState<Lead[]>(sampleLeads);
  const [isLoading] = useState(false);

  // Selection state from store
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

  // Calculate selection state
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
    // TODO: Implement edit lead modal
  };

  const handleDeleteLead = (lead: Lead) => {
    console.log("Delete lead:", lead);
    // TODO: Implement delete confirmation
  };

  const handleRowClick = (lead: Lead) => {
    console.log("Row clicked:", lead);
    // TODO: Implement row click action (e.g., open detail view)
  };

  return (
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
    />
  );
}
