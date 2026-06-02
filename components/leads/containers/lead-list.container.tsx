"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { useLeadStore } from "@/stores/lead-store";
import { LeadTablePresenter, type TeamMember } from "../presenters/lead-table.presenter";
import { LeadToolbarPresenter } from "../presenters/lead-toolbar.presenter";
import type { FilterValues } from "../presenters/lead-filters.presenter";
import { LeadFormDialogPresenter, type ProductRowValue } from "../presenters/lead-form-dialog.presenter";
import type { LeadTabCounts } from "../presenters/lead-tabs.presenter";
import { BulkAssignDialogPresenter } from "../presenters/bulk-assign-dialog.presenter";
import { BulkStageDialogPresenter } from "../presenters/bulk-stage-dialog.presenter";
import { BulkTagDialogPresenter } from "../presenters/bulk-tag-dialog.presenter";
import { BulkFollowUpDialogPresenter } from "../presenters/bulk-followup-dialog.presenter";
import { useLeads, useCreateLead, useUpdateLead, useLeadDashboard, type LeadListParams } from "@/hooks/use-lead";
import { useMembers } from "@/hooks/use-member";
import { useProducts } from "@/hooks/use-product";
import { useOrgStore } from "@/stores/org-store";
import type { UILeadWithProducts } from "@/types";
import type { LeadStatus } from "@/types/lead/lead.constants";

// Helper function to format date as YYYY-MM-DD
const formatDateOnly = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export function LeadListContainer() {
  // Get organization ID from store
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId = activeOrg?.id || "";

  const createLead = useCreateLead(orgId);
  const updateLead = useUpdateLead(orgId);

  // Dashboard API — drives tab counts
  const dashboardQuery = useLeadDashboard(orgId);
  const dashboard = dashboardQuery.data;

  // Fetch real team members from API
  const membersQuery = useMembers(orgId);
  const teamMembers: TeamMember[] = (membersQuery.data?.members || []).map((m) => ({
    id: m.user.id,
    name: m.user.name,
  }));

  // Fetch products from API
  const productsQuery = useProducts(orgId);
  const productOptions = (productsQuery.data?.products || []).map((p) => ({
    id: p.id,
    name: p.name,
    price: p.price.toString(),
    currency: p.currency,
  }));
  
  // Toolbar state
  const [activeTab, setActiveTab] = useState("All");
  const [searchValue, setSearchValue] = useState("");
  
  // Filter state
  const [filters, setFilters] = useState<FilterValues>({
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
  
  // Form field states — lead
  const [formTitle, setFormTitle] = useState("");
  const [formStatus, setFormStatus] = useState<LeadStatus | "">("");
  const [formScore, setFormScore] = useState("");
  const [formSource, setFormSource] = useState("");
  const [formBudget, setFormBudget] = useState("");
  const [formCurrency, setFormCurrency] = useState("USD");
  const [formExpectedClose, setFormExpectedClose] = useState("");
  const [formNotes, setFormNotes] = useState("");
  // Form field states — meta
  const [formMetaIndustry, setFormMetaIndustry] = useState("");
  const [formMetaPriority, setFormMetaPriority] = useState("");
  // Form field states — contact
  const [formFirstName, setFormFirstName] = useState("");
  const [formLastName, setFormLastName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formMobile, setFormMobile] = useState("");
  const [formCompany, setFormCompany] = useState("");
  const [formJobTitle, setFormJobTitle] = useState("");
  const [formContactSource, setFormContactSource] = useState("");
  // Form field states — products
  const [formProducts, setFormProducts] = useState<ProductRowValue[]>([]);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);
  
  // Build API query parameters from filters
  const apiParams = useMemo<LeadListParams>(() => {
    const params: LeadListParams = {
      page: currentPage,
      limit: itemsPerPage,
    };

    // Search
    if (searchValue.trim()) {
      params.search = searchValue.trim();
    }

    // Tab-based filters
    switch (activeTab) {
      case "New":
        params.status = "new";
        break;
      case "Unassigned":
        params.assigned_to = "unassigned";
        break;
      case "Today":
        // Filter by today's follow-up date
        const today = new Date();
        params.follow_up_from = formatDateOnly(today);
        params.follow_up_to = formatDateOnly(today);
        break;
      case "Missed":
        // Filter by follow-up dates before today
        const now = new Date();
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        params.follow_up_to = formatDateOnly(yesterday);
        break;
      case "Hot":
        params.priority = "hot";
        break;
      case "Demo Scheduled":
        params.status = "contacted";
        break;
      case "Won":
        params.status = "converted";
        break;
      case "Lost":
        params.status = "lost";
        break;
    }

    // Source filter (multiple values - send first one for now, or backend needs to support comma-separated)
    if (filters.source.length > 0) {
      params.source = filters.source[0]; // TODO: Update if backend supports multiple sources
    }

    // Stage filter (multiple values - send first one for now)
    if (filters.stage.length > 0) {
      params.status = filters.stage[0]; // TODO: Update if backend supports multiple statuses
    }

    // Priority filter (multiple values - send first one for now)
    if (filters.priority.length > 0) {
      const priority = filters.priority[0].toLowerCase();
      params.priority = priority;
    }

    // Product filter (multiple values - send first one for now)
    if (filters.product.length > 0) {
      params.product_id = filters.product[0];
    }

    // Assigned To filter (multiple values - send first one for now)
    if (filters.assignedTo.length > 0) {
      params.assigned_to = filters.assignedTo[0];
    }

    // Follow-Up Date filter
    if (filters.followUpDate) {
      // If the value is already in YYYY-MM-DD format, use it directly
      // Otherwise, format it
      if (filters.followUpDate.includes('T')) {
        const date = new Date(filters.followUpDate);
        params.follow_up_date = formatDateOnly(date);
      } else {
        params.follow_up_date = filters.followUpDate;
      }
    }

    return params;
  }, [currentPage, itemsPerPage, searchValue, activeTab, filters]);

  // Use the real leads hooks with server-side filtering
  const leadsQuery = useLeads(orgId, apiParams);
  const leads = leadsQuery.data?.leads || [];
  const pagination = leadsQuery.data?.pagination;
  const isLoading = leadsQuery.isLoading;
  
  // No client-side filtering needed - all filtering is done server-side
  const filteredLeads = leads;

  const totalItems = pagination?.total || 0;
  const totalPages = pagination?.total_pages || 1;

  // ── Tab counts — sourced from GET /v1/organizations/:orgId/leads/dashboard ──
  const tabCounts = useMemo<LeadTabCounts>(() => ({
    All:              dashboard?.total_leads.count      ?? 0,
    New:              dashboard?.new_unassigned.count   ?? 0,
    Unassigned:       dashboard?.admin_action.unassigned_leads ?? 0,
    Today:            dashboard?.todays_followups.count ?? 0,
    Missed:           dashboard?.missed_followups.count ?? 0,
    Hot:              dashboard?.hot_leads.count        ?? 0,
    "Demo Scheduled": dashboard?.demo_scheduled.count  ?? 0,
    Won:              dashboard?.won_this_month.count   ?? 0,
    Lost:             dashboard?.closed_leads.count     ?? 0,
  }), [dashboard]);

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
  const handleEditLead = (lead: UILeadWithProducts) => {
    console.log("Edit lead:", lead);
  };

  const handleDeleteLead = (lead: UILeadWithProducts) => {
    console.log("Delete lead:", lead);
  };

  const handleRowClick = (lead: UILeadWithProducts) => {
    console.log("Row clicked:", lead);
  };

  // Assignment handler
  const handleAssignLead = async (leadId: string, memberId: string | null) => {
    try {
      await updateLead.mutateAsync({
        id: leadId,
        payload: { assigned_to: memberId || undefined },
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
    setCurrentPage(1); // Reset to first page when changing tabs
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
    setFormStatus("");
    setFormScore("");
    setFormSource("");
    setFormBudget("");
    setFormCurrency("USD");
    setFormExpectedClose("");
    setFormNotes("");
    setFormMetaIndustry("");
    setFormMetaPriority("");
    setFormFirstName("");
    setFormLastName("");
    setFormEmail("");
    setFormPhone("");
    setFormMobile("");
    setFormCompany("");
    setFormJobTitle("");
    setFormContactSource("");
    setFormProducts([]);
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
            payload: { assigned_to: memberId || undefined },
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
            payload: { status: stage as LeadStatus },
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

    // Build meta — only include if at least one value is set
    const meta: Record<string, unknown> = {};
    if (formMetaIndustry.trim()) meta.industry = formMetaIndustry.trim();
    if (formMetaPriority) meta.priority = formMetaPriority;

    // Build products — only include rows with a product_id
    const products = formProducts
      .filter((p) => p.product_id.trim())
      .map((p) => ({
        product_id: p.product_id.trim(),
        quantity: Number(p.quantity) || 1,
        ...(p.unit_price !== "" ? { unit_price: Number(p.unit_price) } : {}),
        ...(p.discount !== "" ? { discount: Number(p.discount) } : {}),
        ...(p.note.trim() ? { note: p.note.trim() } : {}),
      }));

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
          source: formContactSource.trim() || undefined,
        },
        ...(formStatus ? { status: formStatus } : {}),
        ...(formScore !== "" ? { score: Number(formScore) } : {}),
        ...(formSource.trim() ? { source: formSource.trim() } : {}),
        ...(formBudget !== "" ? { budget: Number(formBudget) } : {}),
        ...(formCurrency ? { currency: formCurrency } : {}),
        ...(formExpectedClose
          ? { expected_close: new Date(formExpectedClose).toISOString() }
          : {}),
        ...(formNotes.trim() ? { notes: formNotes.trim() } : {}),
        ...(Object.keys(meta).length > 0 ? { meta } : {}),
        ...(products.length > 0 ? { products } : {}),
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
        tabCounts={tabCounts}
        searchValue={searchValue}
        onSearchChange={handleSearchChange}
        filters={filters}
        onFilterChange={handleFilterChange}
        onClearFilters={handleClearFilters}
        productOptions={productOptions}
        assignedToOptions={teamMembers}
        hasSelectedLeads={hasSelectedLeads}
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
        formStatus={formStatus}
        formScore={formScore}
        formSource={formSource}
        formBudget={formBudget}
        formCurrency={formCurrency}
        formExpectedClose={formExpectedClose}
        formNotes={formNotes}
        formMetaIndustry={formMetaIndustry}
        formMetaPriority={formMetaPriority}
        formFirstName={formFirstName}
        formLastName={formLastName}
        formEmail={formEmail}
        formPhone={formPhone}
        formMobile={formMobile}
        formCompany={formCompany}
        formJobTitle={formJobTitle}
        formContactSource={formContactSource}
        formProducts={formProducts}
        productOptions={productOptions}
        onFormTitleChange={setFormTitle}
        onFormStatusChange={setFormStatus}
        onFormScoreChange={setFormScore}
        onFormSourceChange={setFormSource}
        onFormBudgetChange={setFormBudget}
        onFormCurrencyChange={setFormCurrency}
        onFormExpectedCloseChange={setFormExpectedClose}
        onFormNotesChange={setFormNotes}
        onFormMetaIndustryChange={setFormMetaIndustry}
        onFormMetaPriorityChange={setFormMetaPriority}
        onFormFirstNameChange={setFormFirstName}
        onFormLastNameChange={setFormLastName}
        onFormEmailChange={setFormEmail}
        onFormPhoneChange={setFormPhone}
        onFormMobileChange={setFormMobile}
        onFormCompanyChange={setFormCompany}
        onFormJobTitleChange={setFormJobTitle}
        onFormContactSourceChange={setFormContactSource}
        onAddProduct={() =>
          setFormProducts((prev) => [
            ...prev,
            { product_id: "", quantity: 1, unit_price: "", discount: "", note: "" },
          ])
        }
        onRemoveProduct={(index) =>
          setFormProducts((prev) => prev.filter((_, i) => i !== index))
        }
        onProductChange={(index, field, value) =>
          setFormProducts((prev) =>
            prev.map((p, i) => (i === index ? { ...p, [field]: value } : p))
          )
        }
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
