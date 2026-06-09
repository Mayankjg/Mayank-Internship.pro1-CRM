"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { leadService } from "@/services/lead-service";
import { reminderService } from "@/services/reminder-service";
import { useLeadStore } from "@/stores/lead-store";
import { LeadTablePresenter, type TeamMember } from "../presenters/lead-table.presenter";
import { LeadToolbarPresenter } from "../presenters/lead-toolbar.presenter";
import { StatCardPresenter } from "../presenters/stat-card.presenter";
import type { FilterValues } from "../presenters/lead-filters.presenter";
import { LeadFormDialogPresenter, type ProductRowValue } from "../presenters/lead-form-dialog.presenter";
import type { LeadTabCounts } from "../presenters/lead-tabs.presenter";
import { BulkAssignDialogPresenter } from "../presenters/bulk-assign-dialog.presenter";
import { BulkStageDialogPresenter } from "../presenters/bulk-stage-dialog.presenter";
import { BulkTagDialogPresenter } from "../presenters/bulk-tag-dialog.presenter";
import { BulkFollowUpDialogPresenter } from "../presenters/bulk-followup-dialog.presenter";
import {
  useLeads,
  useCreateLead,
  useUpdateLead,
  useUpdateLeadStatus,
  useVoidLead,
  useRestoreLead,
  useDeleteLead,
  type ListLeadsParams,
} from "@/hooks/use-lead";
import { useMembers } from "@/hooks/use-member";
import { useProducts } from "@/hooks/use-product";
import { useTags } from "@/hooks/use-tag";
import { useOrgStore } from "@/stores/org-store";
import { COUNTRY_CODES } from "@/config/constants";
import { usePhoneInput } from "@/hooks/use-phone-input";
import type { UILeadListItem } from "@/types";
import type { LeadStatus } from "@/types/lead/lead.constants";

// Helper function to format date as YYYY-MM-DD
const formatDateOnly = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

interface LeadListContainerProps {}

export function LeadListContainer({}: LeadListContainerProps = {}) {
  const router = useRouter();

  // Get organization ID from store
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId = activeOrg?.id || "";

  const createLead    = useCreateLead(orgId);
  const updateLead    = useUpdateLead(orgId);
  const updateStatus  = useUpdateLeadStatus(orgId);
  const voidLead      = useVoidLead(orgId);
  const restoreLead   = useRestoreLead(orgId);
  const deleteLead    = useDeleteLead(orgId);
  // id is passed per-call inside mutateAsync — one hook handles all leads

  // Fetch real tags for the bulk-tag dialog
  const tagsQuery  = useTags(orgId);
  const tagOptions = (tagsQuery.data || []).map((t) => ({ id: t.id, name: t.name, color: t.color }));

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
  const [isBulkAssignOpen,      setIsBulkAssignOpen]      = useState(false);
  const [isBulkTagOpen,         setIsBulkTagOpen]         = useState(false);
  const [isBulkStageOpen,       setIsBulkStageOpen]       = useState(false);
  const [isBulkFollowUpOpen,    setIsBulkFollowUpOpen]    = useState(false);
  const [isBulkAddingTag,       setIsBulkAddingTag]       = useState(false);
  const [isBulkSettingFollowUp, setIsBulkSettingFollowUp] = useState(false);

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
  const [formCompany, setFormCompany] = useState("");
  const [formJobTitle, setFormJobTitle] = useState("");
  const [formContactSource, setFormContactSource] = useState("");
  
  // Form field states — products
  const [formProducts, setFormProducts] = useState<ProductRowValue[]>([]);

  // Phone input hooks - manages phone number and country code separately
  const phoneInput = usePhoneInput("IN");
  const mobileInput = usePhoneInput("IN");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);

  // Build API query parameters from filters + tab + search + pagination
  const apiParams = useMemo<ListLeadsParams>(() => {
    const params: ListLeadsParams = {
      page:  currentPage,
      limit: itemsPerPage,
    };

    if (searchValue.trim()) {
      params.search = searchValue.trim();
    }

    const tabMapping: Record<string, string> = {
      "All":        "all",
      "New":        "new",
      "Unassigned": "unassigned",
      "Today":      "today",
      "Missed":     "missed",
      "Hot":        "hot",
      "Won":        "won",
      "Lost":       "lost",
      "Voided":     "voided",
    };

    if (activeTab && tabMapping[activeTab]) {
      params.tab = tabMapping[activeTab];
    }

    if (filters.source.length > 0) {
      params.source = filters.source[0];
    }

    if (filters.stage.length > 0) {
      params.status = filters.stage[0];
    }

    if (filters.priority.length > 0) {
      params.priority = filters.priority[0].toLowerCase();
    }

    if (filters.product.length > 0) {
      params.product_id = filters.product[0];
    }

    if (filters.assignedTo.length > 0) {
      params.assigned_to = filters.assignedTo[0];
    }

    if (filters.followUpDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      switch (filters.followUpDate) {
        case "Today":
          params.follow_up_date = formatDateOnly(today);
          break;
        case "Tomorrow":
          const tomorrow = new Date(today);
          tomorrow.setDate(tomorrow.getDate() + 1);
          params.follow_up_date = formatDateOnly(tomorrow);
          break;
        case "This Week":
          const endOfWeek = new Date(today);
          endOfWeek.setDate(endOfWeek.getDate() + (7 - today.getDay()));
          params.follow_up_from = formatDateOnly(today);
          params.follow_up_to   = formatDateOnly(endOfWeek);
          break;
        case "Next Week":
          const nextWeekStart = new Date(today);
          nextWeekStart.setDate(nextWeekStart.getDate() + (7 - today.getDay() + 1));
          const nextWeekEnd = new Date(nextWeekStart);
          nextWeekEnd.setDate(nextWeekEnd.getDate() + 6);
          params.follow_up_from = formatDateOnly(nextWeekStart);
          params.follow_up_to   = formatDateOnly(nextWeekEnd);
          break;
        case "Overdue":
          const yesterday = new Date(today);
          yesterday.setDate(yesterday.getDate() - 1);
          params.follow_up_to = formatDateOnly(yesterday);
          break;
        default:
          if (filters.followUpDate.includes("-") || filters.followUpDate.includes("/")) {
            params.follow_up_date = filters.followUpDate;
          }
      }
    }

    return params;
  }, [currentPage, itemsPerPage, searchValue, activeTab, filters]);

  // All filtering is server-side — tab_counts comes from the list response
  const leadsQuery  = useLeads(orgId, apiParams);
  const leads       = leadsQuery.data?.leads || [];
  const pagination  = leadsQuery.data?.pagination;
  const isLoading   = leadsQuery.isLoading;
  const isFetching  = leadsQuery.isFetching;
  const filteredLeads = leads;

  const totalItems = pagination?.total || 0;
  const totalPages = pagination?.total_pages || 1;

  // Tab counts — sourced from list response tab_counts field
  const tabCounts = useMemo<LeadTabCounts>(() => {
    const tc = leadsQuery.data?.tab_counts;
    return {
      All:        tc?.all        ?? 0,
      New:        tc?.new        ?? 0,
      Unassigned: tc?.unassigned ?? 0,
      Today:      tc?.today      ?? 0,
      Missed:     tc?.missed     ?? 0,
      Hot:        tc?.hot        ?? 0,
      Won:        tc?.won        ?? 0,
      Lost:       tc?.lost       ?? 0,
      Voided:     (tc as any)?.voided ?? 0,
    };
  }, [leadsQuery.data?.tab_counts]);

  // Map tab counts to stat cards
  const stats = useMemo(() => [
    {
      title: "Total Leads",
      value: tabCounts.All.toString(),
      change: "0",
      color: "bg-green-100",
      icon: "users",
    },
    {
      title: "New / Unassigned",
      value: tabCounts.Unassigned.toString(),
      change: "0",
      color: "bg-blue-100",
      icon: "user-plus",
    },
    {
      title: "Today's Follow-Ups",
      value: tabCounts.Today.toString(),
      change: "0",
      color: "bg-yellow-100",
      icon: "calendar",
    },
    {
      title: "Missed Follow-Ups",
      value: tabCounts.Missed.toString(),
      change: "0",
      color: "bg-red-100",
      icon: "alert-circle",
    },
    {
      title: "Hot Leads",
      value: tabCounts.Hot.toString(),
      change: "0",
      color: "bg-orange-100",
      icon: "flame",
    },
    {
      title: "Won This Month",
      value: tabCounts.Won.toString(),
      change: "0",
      color: "bg-emerald-100",
      icon: "trophy",
    },
    {
      title: "Lost Leads",
      value: tabCounts.Lost.toString(),
      change: "0",
      color: "bg-cyan-100",
      icon: "check-circle",
    },
  ], [tabCounts]);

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
  const handleEditLead = (lead: UILeadListItem) => {
    // TODO: Implement edit lead logic
  };

  const handleDeleteLead = (lead: UILeadListItem) => {
    // TODO: Implement delete lead logic
  };

  const handleRowClick = (lead: UILeadListItem) => {
    router.push(`/leads/${lead.id}`);
  };

  // Assignment handler — passes id inside payload, not at hook level
  const handleAssignLead = async (leadId: string, memberId: string | null) => {
    try {
      await updateLead.mutateAsync({
        id:      leadId,
        payload: { assigned_to: memberId || undefined },
      });
    } catch (error) {
      console.error("Failed to assign lead:", error);
    }
  };

  // Void handler
  const handleVoidLead = async (leadId: string) => {
    try {
      await voidLead.mutateAsync(leadId);
    } catch (error) {
      console.error("Failed to void lead:", error);
    }
  };

  // Restore handler
  const handleRestoreLead = async (leadId: string) => {
    try {
      await restoreLead.mutateAsync(leadId);
    } catch (error) {
      console.error("Failed to restore lead:", error);
    }
  };

  // Delete forever handler
  const handleDeleteForever = async (leadId: string) => {
    try {
      await deleteLead.mutateAsync(leadId);
    } catch (error) {
      console.error("Failed to permanently delete lead:", error);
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
    setCurrentPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearchValue(value);
    setCurrentPage(1);
  };

  const handleFilterChange = (filterKey: keyof FilterValues, value: any) => {
    setFilters((prev) => ({ ...prev, [filterKey]: value }));
    setCurrentPage(1);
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
    // TODO: Implement filter click logic
  };

  const handleAddLeadClick = () => {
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
    setFormCompany("");
    setFormJobTitle("");
    setFormContactSource("");
    setFormProducts([]);
    // Reset phone inputs
    phoneInput.reset("IN");
    mobileInput.reset("IN");
    setIsFormOpen(true);
  };

  // Bulk action handlers
  const handleBulkAssignClick = () => {
    if (!hasSelectedLeads) { toast.error("Please select at least one lead"); return; }
    setIsBulkAssignOpen(true);
  };

  const handleBulkAddTagClick = () => {
    if (!hasSelectedLeads) { toast.error("Please select at least one lead"); return; }
    setIsBulkTagOpen(true);
  };

  const handleBulkChangeStageClick = () => {
    if (!hasSelectedLeads) { toast.error("Please select at least one lead"); return; }
    setIsBulkStageOpen(true);
  };

  const handleBulkSetFollowUpClick = () => {
    if (!hasSelectedLeads) { toast.error("Please select at least one lead"); return; }
    setIsBulkFollowUpOpen(true);
  };

  const getSelectedLeadIds = (): string[] => {
    if (selectAllAcrossPages) return filteredLeads.map((lead) => lead.id);
    return Object.keys(selectedRows).filter((id) => selectedRows[id]);
  };

  const handleBulkAssign = async (memberId: string | null) => {
    const leadIds = getSelectedLeadIds();
    try {
      await Promise.all(
        leadIds.map((id) =>
          updateLead.mutateAsync({ id, payload: { assigned_to: memberId || undefined } })
        )
      );
      setIsBulkAssignOpen(false);
      setSelectAll(false);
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
          updateStatus.mutateAsync({ leadId: id, payload: { status: stage as LeadStatus } })
        )
      );
      setIsBulkStageOpen(false);
      setSelectAll(false);
      toast.success(`Stage changed for ${leadIds.length} lead${leadIds.length !== 1 ? "s" : ""}`);
    } catch (error) {
      console.error("Failed to bulk change stage:", error);
    }
  };

  const handleBulkAddTag = async (tagIds: string[]) => {
    const leadIds = getSelectedLeadIds();
    setIsBulkAddingTag(true);
    try {
      await Promise.all(
        leadIds.flatMap((leadId) =>
          tagIds.map((tagId) =>
            leadService.attachTag(orgId, leadId, { tag_id: tagId })
          )
        )
      );
      setIsBulkTagOpen(false);
      setSelectAll(false);
      toast.success(`Added ${tagIds.length} tag${tagIds.length !== 1 ? "s" : ""} to ${leadIds.length} lead${leadIds.length !== 1 ? "s" : ""}`);
    } catch (error) {
      console.error("Failed to bulk add tags:", error);
      toast.error("Failed to add tags. Please try again.");
    } finally {
      setIsBulkAddingTag(false);
    }
  };

  const handleBulkSetFollowUp = async (date: string, time: string) => {
    const leadIds = getSelectedLeadIds();
    const remindAt = new Date(`${date}T${time}:00`).toISOString();
    setIsBulkSettingFollowUp(true);
    try {
      await Promise.all(
        leadIds.map((leadId) =>
          reminderService.createForLead(orgId, leadId, {
            title:     "Follow-Up",
            remind_at: remindAt,
          })
        )
      );
      setIsBulkFollowUpOpen(false);
      setSelectAll(false);
      toast.success(`Follow-up set for ${leadIds.length} lead${leadIds.length !== 1 ? "s" : ""}`);
    } catch (error) {
      console.error("Failed to bulk set follow-up:", error);
      toast.error("Failed to set follow-up. Please try again.");
    } finally {
      setIsBulkSettingFollowUp(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formTitle.trim() || !formFirstName.trim() || !formLastName.trim()) {
      toast.error("Lead title, first name, and last name are required");
      return;
    }

    const meta: Record<string, unknown> = {};
    if (formMetaIndustry.trim()) meta.industry = formMetaIndustry.trim();
    if (formMetaPriority) meta.priority = formMetaPriority;

    const products = formProducts
      .filter((p) => p.product_id.trim())
      .map((p) => ({
        product_id: p.product_id.trim(),
        quantity:   Number(p.quantity) || 1,
        ...(p.unit_price !== "" ? { unit_price: Number(p.unit_price) } : {}),
        ...(p.discount   !== "" ? { discount:   Number(p.discount)   } : {}),
        ...(p.note.trim()       ? { note:        p.note.trim()        } : {}),
      }));

    try {
      await createLead.mutateAsync({
        title: formTitle.trim(),
        contact: {
          first_name: formFirstName.trim(),
          last_name:  formLastName.trim(),
          email:      formEmail.trim()         || undefined,
          // Get formatted phone numbers - the hook handles everything!
          phone:      phoneInput.getFormattedPhone(),
          mobile:     mobileInput.getFormattedPhone(),
          company:    formCompany.trim()       || undefined,
          job_title:  formJobTitle.trim()      || undefined,
          source:     formContactSource.trim() || undefined,
        },
        ...(formStatus                ? { status:         formStatus                              } : {}),
        ...(formScore !== ""          ? { score:          Number(formScore)                       } : {}),
        ...(formSource.trim()         ? { source:         formSource.trim()                       } : {}),
        ...(formBudget !== ""         ? { budget:         Number(formBudget)                      } : {}),
        ...(formCurrency              ? { currency:       formCurrency                            } : {}),
        ...(formExpectedClose         ? { expected_close: new Date(formExpectedClose).toISOString()} : {}),
        ...(formNotes.trim()          ? { notes:          formNotes.trim()                        } : {}),
        ...(Object.keys(meta).length  ? { meta                                                    } : {}),
        ...(products.length           ? { products                                                } : {}),
      });

      setIsFormOpen(false);
    } catch (error) {
      console.error("Failed to create lead:", error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="overflow-x-auto pb-4 pt-1 scrollbar-none">
        <div className="grid grid-cols-7 gap-6 min-w-[1200px] w-full">
          {stats.map((item, index) => (
            <StatCardPresenter
              key={item.title}
              {...item}
              showConnector={index < stats.length - 1}
            />
          ))}
        </div>
      </div>

      {/* Leads Table */}
      <div className="bg-white border border-[#e2e6f0] overflow-hidden shadow-sm">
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
        onAddLeadClick={handleAddLeadClick}
      />

      <LeadTablePresenter
        leads={filteredLeads}
        isLoading={isLoading || isFetching}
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
        onVoidLead={handleVoidLead}
        onRestoreLead={handleRestoreLead}
        onDeleteForever={handleDeleteForever}
        isVoidedTab={activeTab === "Voided"}
        isVoiding={voidLead.isVoiding}
        isRestoring={restoreLead.isRestoring}
        isDeleting={deleteLead.isDeleting}
        teamMembers={teamMembers}
        isAssigning={updateLead.isUpdating}
        currentPage={currentPage}
        totalPages={totalPages}
        itemsPerPage={itemsPerPage}
        onPageChange={handlePageChange}
        onItemsPerPageChange={handleItemsPerPageChange}
      />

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
        formPhone={phoneInput.phone}
        formMobile={mobileInput.phone}
        formCompany={formCompany}
        formJobTitle={formJobTitle}
        formContactSource={formContactSource}
        phoneConfig={phoneInput.phoneConfig}
        mobileConfig={mobileInput.phoneConfig}
        countryCodeOptions={COUNTRY_CODES}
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
        onFormPhoneChange={phoneInput.setPhone}
        onFormMobileChange={mobileInput.setPhone}
        onFormCompanyChange={setFormCompany}
        onFormJobTitleChange={setFormJobTitle}
        onFormContactSourceChange={setFormContactSource}
        onPhoneConfigChange={phoneInput.setPhoneConfig}
        onMobileConfigChange={mobileInput.setPhoneConfig}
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
        tagOptions={tagOptions}
        isAdding={isBulkAddingTag}
      />

      <BulkFollowUpDialogPresenter
        isOpen={isBulkFollowUpOpen}
        onOpenChange={setIsBulkFollowUpOpen}
        selectedCount={selectedCount}
        onSetFollowUp={handleBulkSetFollowUp}
        isSetting={isBulkSettingFollowUp}
      />
      </div>
    </div>
  );
}