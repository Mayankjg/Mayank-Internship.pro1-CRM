"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { useLeadStore } from "@/stores/lead-store";
import { LeadTablePresenter, type TeamMember } from "../presenters/lead-table.presenter";
import { LeadToolbarPresenter } from "../presenters/lead-toolbar.presenter";
import { LeadFormDialogPresenter } from "../presenters/lead-form-dialog.presenter";
import { useLeads, useCreateLead, useUpdateLead } from "@/hooks/use-lead";
import { useOrgStore } from "@/stores/org-store";
import type { UILead } from "@/types";

export function LeadListContainer() {
  // Get organization ID from store
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId = activeOrg?.id || "";

  // Use the real leads hooks
  const leadsQuery = useLeads(orgId);
  const leads = leadsQuery.data?.leads || [];
  const isLoading = leadsQuery.isLoading;
  const createLead = useCreateLead(orgId);
  const updateLead = useUpdateLead(orgId);
  
  // TODO: Replace with actual team members from API when available
  // For now, using mock data - this should be fetched from a team members endpoint
  const teamMembers: TeamMember[] = [
    { id: "user-1", name: "John Doe" },
    { id: "user-2", name: "Jane Smith" },
    { id: "user-3", name: "Mike Johnson" },
    { id: "user-4", name: "Sarah Williams" },
  ];
  
  // Toolbar state
  const [activeTab, setActiveTab] = useState("All");
  const [searchValue, setSearchValue] = useState("");
  
  // Form dialog state
  const [isFormOpen, setIsFormOpen] = useState(false);
  
  // Form field states
  const [formTitle, setFormTitle] = useState("");
  const [formSource, setFormSource] = useState("");
  const [formNotes, setFormNotes] = useState("");
  const [formFirstName, setFormFirstName] = useState("");
  const [formLastName, setFormLastName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formMobile, setFormMobile] = useState("");
  const [formCompany, setFormCompany] = useState("");
  const [formJobTitle, setFormJobTitle] = useState("");
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);
  const totalItems = leads.length;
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

  const handleCheckboxChange = (leadId: string, checked: boolean) => {
    toggleRowSelection(leadId, checked);
  };

  // Action handlers
  const handleEditLead = (lead: UILead) => {
    console.log("Edit lead:", lead);
  };

  const handleDeleteLead = (lead: UILead) => {
    console.log("Delete lead:", lead);
  };

  const handleRowClick = (lead: UILead) => {
    console.log("Row clicked:", lead);
  };

  // Assignment handler
  const handleAssignLead = async (leadId: string, memberId: string | null) => {
    try {
      await updateLead.mutateAsync({
        id: leadId,
        payload: { assigned_to: memberId },
      });
    } catch (error) {
      // Error is already handled by the hook
      console.error("Failed to assign lead:", error);
    }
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
    // Reset form fields
    setFormTitle("");
    setFormSource("");
    setFormNotes("");
    setFormFirstName("");
    setFormLastName("");
    setFormEmail("");
    setFormPhone("");
    setFormMobile("");
    setFormCompany("");
    setFormJobTitle("");
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formTitle.trim() || !formFirstName.trim() || !formLastName.trim()) {
      toast.error("Lead title, first name, and last name are required");
      return;
    }

    try {
      await createLead.mutateAsync({
        title: formTitle.trim(),
        contact: {
          first_name: formFirstName.trim(),
          last_name: formLastName.trim(),
          email: formEmail.trim() || undefined,
          phone: formPhone.trim() || undefined,
          mobile: formMobile.trim() || undefined,
          company: formCompany.trim() || undefined,
          job_title: formJobTitle.trim() || undefined,
          source: formSource.trim() || undefined,
        },
        notes: formNotes.trim() || undefined,
        source: formSource.trim() || undefined,
      });
      
      setIsFormOpen(false);
      // Form fields will be reset when dialog opens again
    } catch (error) {
      // Error is already handled by the hook
      console.error("Failed to create lead:", error);
    }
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
        onAssignLead={handleAssignLead}
        teamMembers={teamMembers}
        isAssigning={updateLead.isUpdating}
        currentPage={currentPage}
        totalPages={totalPages}
        itemsPerPage={itemsPerPage}
        onPageChange={handlePageChange}
        onItemsPerPageChange={handleItemsPerPageChange}
      />

      {/* Lead Form Dialog */}
      <LeadFormDialogPresenter
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        formTitle={formTitle}
        formSource={formSource}
        formNotes={formNotes}
        formFirstName={formFirstName}
        formLastName={formLastName}
        formEmail={formEmail}
        formPhone={formPhone}
        formMobile={formMobile}
        formCompany={formCompany}
        formJobTitle={formJobTitle}
        onFormTitleChange={setFormTitle}
        onFormSourceChange={setFormSource}
        onFormNotesChange={setFormNotes}
        onFormFirstNameChange={setFormFirstName}
        onFormLastNameChange={setFormLastName}
        onFormEmailChange={setFormEmail}
        onFormPhoneChange={setFormPhone}
        onFormMobileChange={setFormMobile}
        onFormCompanyChange={setFormCompany}
        onFormJobTitleChange={setFormJobTitle}
        onSubmit={handleFormSubmit}
        isSubmitting={createLead.isCreating}
      />
    </div>
  );
}
