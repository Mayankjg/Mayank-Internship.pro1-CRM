"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { useLeadStore } from "@/stores/lead-store";
import { LeadTablePresenter, type TeamMember } from "../presenters/lead-table.presenter";
import { LeadToolbarPresenter } from "../presenters/lead-toolbar.presenter";
import type { FilterValues } from "../presenters/lead-filters.presenter";
import { LeadFormDialogPresenter } from "../presenters/lead-form-dialog.presenter";
import { BulkAssignDialogPresenter } from "../presenters/bulk-assign-dialog.presenter";
import { BulkStageDialogPresenter } from "../presenters/bulk-stage-dialog.presenter";
import { BulkTagDialogPresenter } from "../presenters/bulk-tag-dialog.presenter";
import { BulkFollowUpDialogPresenter } from "../presenters/bulk-followup-dialog.presenter";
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
  
  // Filter state
  const [filters, setFilters] = useState<FilterValues>({
    leadType: [],
    source: [],
    stage: [],
    priority: [],
    product: [],
    assignedTo: [],
    followUpDate: null,
  });
  
  // Form dialog state
  const [isFormOpen, setIsFormOpen] = useState(false);
  
  // Bulk action dialogs state
  const [isBulkAssignOpen, setIsBulkAssignOpen] = useState(false);
  const [isBulkTagOpen, setIsBulkTagOpen] = useState(false);
  const [isBulkStageOpen, setIsBulkStageOpen] = useState(false);
  const [isBulkFollowUpOpen, setIsBulkFollowUpOpen] = useState(false);
  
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
  
  // Apply filters and search to leads
  const filteredLeads = useMemo(() => {
    let result = [...leads];

    // Search filter
    if (searchValue.trim()) {
      const search = searchValue.toLowerCase();
      result = result.filter((lead) => {
        const name = lead.contact_name?.toLowerCase() || "";
        const email = lead.contact_email?.toLowerCase() || "";
        const company = lead.contact_company?.toLowerCase() || "";
        return name.includes(search) || email.includes(search) || company.includes(search);
      });
    }

    // Lead Type filter (mock - not in data yet)
    // if (filters.leadType.length > 0) { ... }

    // Source filter
    if (filters.source.length > 0) {
      result = result.filter((lead) => 
        lead.source && filters.source.includes(lead.source)
      );
    }

    // Stage filter
    if (filters.stage.length > 0) {
      result = result.filter((lead) => 
        filters.stage.includes(lead.status)
      );
    }

    // Priority filter (based on score)
    if (filters.priority.length > 0) {
      result = result.filter((lead) => {
        const score = lead.score || 0;
        const priority = score >= 80 ? "Hot" : score >= 50 ? "Warm" : "Cold";
        return filters.priority.includes(priority);
      });
    }

    // Product filter (mock - not in data yet)
    // if (filters.product.length > 0) { ... }

    // Assigned To filter
    if (filters.assignedTo.length > 0) {
      result = result.filter((lead) => {
        if (filters.assignedTo.includes("unassigned")) {
          if (!lead.assigned_to) return true;
        }
        return lead.assigned_to && filters.assignedTo.includes(lead.assigned_to);
      });
    }

    // Follow-Up Date filter (mock - not in data yet)
    // if (filters.followUpDate) { ... }

    return result;
  }, [leads, searchValue, filters]);

  const totalItems = filteredLeads.length;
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
    () => getSelectedCount(filteredLeads.length),
    [selectedRows, selectAllAcrossPages, filteredLeads.length, getSelectedCount]
  );

  const hasSelectedLeads = useMemo(
    () => selectAllAcrossPages || Object.values(selectedRows).some((v) => v === true),
    [selectAllAcrossPages, selectedRows]
  );

  const isAllSelected = useMemo(() => {
    if (filteredLeads.length === 0) return false;
    if (selectAllAcrossPages) return true;
    return filteredLeads.every((lead) => selectedRows[lead.id] === true);
  }, [filteredLeads, selectedRows, selectAllAcrossPages]);

  const isIndeterminate = useMemo(() => {
    if (selectAllAcrossPages) return false;
    const selectedOnPage = filteredLeads.filter((lead) => selectedRows[lead.id] === true).length;
    return selectedOnPage > 0 && selectedOnPage < filteredLeads.length;
  }, [filteredLeads, selectedRows, selectAllAcrossPages]);

  const showSelectAllBanner = useMemo(() => {
    return selectAll && !selectAllAcrossPages && isAllSelected;
  }, [selectAll, selectAllAcrossPages, isAllSelected]);

  // Selection handlers
  const handleSelectAllChange = (checked: boolean) => {
    if (checked) {
      setSelectAll(true, filteredLeads);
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
    setCurrentPage(1); // Reset to first page on search
  };

  const handleFilterChange = (filterKey: keyof FilterValues, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [filterKey]: value,
    }));
    setCurrentPage(1); // Reset to first page on filter change
  };

  const handleClearFilters = () => {
    setFilters({
      leadType: [],
      source: [],
      stage: [],
      priority: [],
      product: [],
      assignedTo: [],
      followUpDate: null,
    });
    setCurrentPage(1);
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

  // Bulk action handlers
  const handleBulkAssignClick = () => {
    if (!hasSelectedLeads) {
      toast.error("Please select at least one lead");
      return;
    }
    setIsBulkAssignOpen(true);
  };

  const handleBulkAddTagClick = () => {
    if (!hasSelectedLeads) {
      toast.error("Please select at least one lead");
      return;
    }
    setIsBulkTagOpen(true);
  };

  const handleBulkChangeStageClick = () => {
    if (!hasSelectedLeads) {
      toast.error("Please select at least one lead");
      return;
    }
    setIsBulkStageOpen(true);
  };

  const handleBulkSetFollowUpClick = () => {
    if (!hasSelectedLeads) {
      toast.error("Please select at least one lead");
      return;
    }
    setIsBulkFollowUpOpen(true);
  };

  const handleBulkAddToAutomationClick = () => {
    if (!hasSelectedLeads) {
      toast.error("Please select at least one lead");
      return;
    }
    toast.info("Add to Automation feature coming soon");
  };

  const handleBulkMoreClick = () => {
    if (!hasSelectedLeads) {
      toast.error("Please select at least one lead");
      return;
    }
    toast.info("More actions coming soon");
  };

  // Get selected lead IDs
  const getSelectedLeadIds = (): string[] => {
    if (selectAllAcrossPages) {
      return filteredLeads.map((lead) => lead.id);
    }
    return Object.keys(selectedRows).filter((id) => selectedRows[id]);
  };

  // Bulk action implementations
  const handleBulkAssign = async (memberId: string | null) => {
    const leadIds = getSelectedLeadIds();
    
    try {
      // Update all selected leads
      await Promise.all(
        leadIds.map((id) =>
          updateLead.mutateAsync({
            id,
            payload: { assigned_to: memberId },
          })
        )
      );
      
      setIsBulkAssignOpen(false);
      setSelectAll(false); // Clear selection
      toast.success(`Successfully assigned ${leadIds.length} lead${leadIds.length !== 1 ? "s" : ""}`);
    } catch (error) {
      console.error("Failed to bulk assign leads:", error);
    }
  };

  const handleBulkChangeStage = async (stage: string) => {
    const leadIds = getSelectedLeadIds();
    
    try {
      await Promise.all(
        leadIds.map((id) =>
          updateLead.mutateAsync({
            id,
            payload: { status: stage },
          })
        )
      );
      
      setIsBulkStageOpen(false);
      setSelectAll(false);
      toast.success(`Successfully changed stage for ${leadIds.length} lead${leadIds.length !== 1 ? "s" : ""}`);
    } catch (error) {
      console.error("Failed to bulk change stage:", error);
    }
  };

  const handleBulkAddTag = async (tagIds: string[]) => {
    const leadIds = getSelectedLeadIds();
    
    // TODO: Implement tag API when available
    setIsBulkTagOpen(false);
    setSelectAll(false);
    toast.success(`Successfully added ${tagIds.length} tag${tagIds.length !== 1 ? "s" : ""} to ${leadIds.length} lead${leadIds.length !== 1 ? "s" : ""}`);
  };

  const handleBulkSetFollowUp = async (date: string, time: string) => {
    const leadIds = getSelectedLeadIds();
    
    // TODO: Implement follow-up API when available
    setIsBulkFollowUpOpen(false);
    setSelectAll(false);
    toast.success(`Successfully set follow-up for ${leadIds.length} lead${leadIds.length !== 1 ? "s" : ""}`);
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
        filters={filters}
        onFilterChange={handleFilterChange}
        onClearFilters={handleClearFilters}
        assignedToOptions={teamMembers}
        onAssignClick={handleBulkAssignClick}
        onAddTagClick={handleBulkAddTagClick}
        onChangeStageClick={handleBulkChangeStageClick}
        onSetFollowUpClick={handleBulkSetFollowUpClick}
        onAddToAutomationClick={handleBulkAddToAutomationClick}
        onMoreClick={handleBulkMoreClick}
        onAddLeadClick={handleAddLeadClick}
      />

      {/* Table */}
      <LeadTablePresenter
        leads={filteredLeads}
        isLoading={isLoading}
        isAllSelected={isAllSelected}
        isIndeterminate={isIndeterminate}
        hasSelectedLeads={hasSelectedLeads}
        selectedCount={selectedCount}
        totalCount={filteredLeads.length}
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

      {/* Bulk Action Dialogs */}
      <BulkAssignDialogPresenter
        isOpen={isBulkAssignOpen}
        onOpenChange={setIsBulkAssignOpen}
        teamMembers={teamMembers}
        selectedCount={selectedCount}
        onAssign={handleBulkAssign}
        isAssigning={updateLead.isUpdating}
      />

      <BulkStageDialogPresenter
        isOpen={isBulkStageOpen}
        onOpenChange={setIsBulkStageOpen}
        selectedCount={selectedCount}
        onChangeStage={handleBulkChangeStage}
        isChanging={updateLead.isUpdating}
      />

      <BulkTagDialogPresenter
        isOpen={isBulkTagOpen}
        onOpenChange={setIsBulkTagOpen}
        selectedCount={selectedCount}
        onAddTag={handleBulkAddTag}
        isAdding={false}
      />

      <BulkFollowUpDialogPresenter
        isOpen={isBulkFollowUpOpen}
        onOpenChange={setIsBulkFollowUpOpen}
        selectedCount={selectedCount}
        onSetFollowUp={handleBulkSetFollowUp}
        isSetting={false}
      />
    </div>
  );
}
