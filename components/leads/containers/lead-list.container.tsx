"use client";

import { useState } from "react";
import { LeadTablePresenter } from "../presenters/lead-table.presenter";
import { LeadToolbarPresenter } from "../presenters/lead-toolbar.presenter";
import { StatCardPresenter } from "../presenters/stat-card.presenter";
import { LeadFormDialogPresenter } from "../presenters/lead-form-dialog.presenter";
import { BulkAssignDialogPresenter } from "../presenters/bulk-assign-dialog.presenter";
import { BulkTransferDialogPresenter } from "../presenters/bulk-transfer-dialog.presenter";
import { SingleTransferDialogPresenter } from "../presenters/single-transfer-dialog.presenter";
import { BulkStageDialogPresenter } from "../presenters/bulk-stage-dialog.presenter";
import { BulkTagDialogPresenter } from "../presenters/bulk-tag-dialog.presenter";
import { BulkFollowUpDialogPresenter } from "../presenters/bulk-followup-dialog.presenter";
import { VoidLeadDialogPresenter } from "../presenters/void-lead-dialog.presenter";
import { useLeadBulkDialogProps } from "./use-lead-bulk-dialog-props";
import { useLeadFormPresenterProps } from "./use-lead-form-presenter-props";
import { useLeadListData } from "./use-lead-list-data";
import { useLeadListDisplayData } from "./use-lead-list-display-data";
import { useLeadListMutations } from "./use-lead-list-mutations";
import { useLeadBulkActions } from "./use-lead-bulk-actions";
import { useLeadFormActions } from "./use-lead-form-actions";
import { useLeadRowActions } from "./use-lead-row-actions";
import { useLeadSelectionActions } from "./use-lead-selection-actions";
import { useLeadTablePresenterProps } from "./use-lead-table-presenter-props";
import { useLeadToolbarActions } from "./use-lead-toolbar-actions";
import { useLeadToolbarPresenterProps } from "./use-lead-toolbar-presenter-props";
import { useOrgStore } from "@/stores/org-store";
import { usePhoneInput } from "@/hooks/use-phone-input";
import { useCurrentPermissions } from "@/hooks/use-current-permissions";
import type { UILeadListItem } from "@/types";

export function LeadListContainer() {
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId     = activeOrg?.id ?? "";
  const [transferLeadTarget, setTransferLeadTarget] = useState<UILeadListItem | null>(null);

  const {
    createLead,
    updateLead,
    voidLead,
    restoreLead,
    deleteLead,
    bulkLeadAction,
    transferLead,
  } = useLeadListMutations({ orgId });

  const {
    activeTab,
    searchValue,
    filters,
    currentPage,
    itemsPerPage,
    filteredLeads,
    pagination,
    isLoading,
    isFetching,
    totalPages,
    tabCounts: apiTabCounts,
    scope: leadListScope,
  } = useLeadListData({ orgId });

  const phoneInput  = usePhoneInput("IN");
  const mobileInput = usePhoneInput("IN");
  const { getModuleCapabilities } = useCurrentPermissions();
  const leadCapabilities = getModuleCapabilities("leads");
  const canWriteLeads = leadCapabilities.write;
  const canDeleteLeads = leadCapabilities.delete;
  const canSelectLeads = leadCapabilities.bulkWrite || leadCapabilities.bulkDelete;

  const { handleAddLeadClick, handleFormSubmit } = useLeadFormActions({
    createLead,
    phoneInput,
    mobileInput,
  });

  const {
    handleEditLead,
    handleDeleteLead,
    handleRowClick,
    handleAssignLead,
    handleVoidLead,
    handleRestoreLead,
    handleDeleteForever,
  } = useLeadRowActions({
    updateLead,
    voidLead,
    restoreLead,
    deleteLead,
  });

  const {
    handlePageChange,
    handleItemsPerPageChange,
    handleTabChange,
    handleSearchChange,
    handleFilterChange,
    handleClearFilters,
  } = useLeadToolbarActions();

  const {
    tagOptions,
    teamMembers,
    productOptions,
    tabCounts,
    stats,
  } = useLeadListDisplayData({
    orgId,
    apiTabCounts,
  });

  const leadFormProps = useLeadFormPresenterProps({
    phoneInput,
    mobileInput,
    productOptions,
    onSubmit: handleFormSubmit,
    isSubmitting: createLead.isCreating,
  });

  const {
    selectedCount,
    hasSelectedLeads,
    isAllSelected,
    isIndeterminate,
    showSelectAllBanner,
    handleSelectAllChange,
    handleSelectAllAcrossPages,
    handleCheckboxChange,
    isLeadSelected,
  } = useLeadSelectionActions({ filteredLeads });

  const {
    handleBulkAssignClick,
    handleBulkTransferClick,
    handleBulkAddTagClick,
    handleBulkChangeStageClick,
    handleBulkSetFollowUpClick,
    handleBulkVoidClick,
    handleBulkAssign,
    handleBulkTransfer,
    handleBulkChangeStage,
    handleBulkAddTag,
    handleBulkSetFollowUp,
    handleBulkVoid,
    isProcessing: isBulkProcessing,
  } = useLeadBulkActions({
    filteredLeads,
    hasSelectedLeads,
    bulkLeadAction,
  });

  const {
    assignDialogProps,
    transferDialogProps,
    stageDialogProps,
    tagDialogProps,
    followUpDialogProps,
    voidDialogProps,
  } = useLeadBulkDialogProps({
    teamMembers,
    tagOptions,
    selectedCount,
    onAssign: handleBulkAssign,
    onTransfer: handleBulkTransfer,
    onChangeStage: handleBulkChangeStage,
    onAddTag: handleBulkAddTag,
    onSetFollowUp: handleBulkSetFollowUp,
    onVoid: handleBulkVoid,
    isProcessing: isBulkProcessing,
  });

  const handleSingleTransfer = async (
    memberId: string,
    context?: { reason?: string }
  ) => {
    if (!transferLeadTarget) return;

    try {
      await transferLead.mutateAsync({
        leadId: transferLeadTarget.id,
        payload: {
          assigned_to: memberId,
          ...(context?.reason ? { reason: context.reason } : {}),
        },
      });
      setTransferLeadTarget(null);
    } catch (error) {
      console.error("Failed to transfer lead:", error);
    }
  };

  const toolbarProps = useLeadToolbarPresenterProps({
    activeTab,
    onTabChange: handleTabChange,
    tabCounts,
    searchValue,
    onSearchChange: handleSearchChange,
    filters,
    onFilterChange: handleFilterChange,
    onClearFilters: handleClearFilters,
    productOptions,
    assignedToOptions: teamMembers,
    hasSelectedLeads,
    onAssignClick: canWriteLeads ? handleBulkAssignClick : undefined,
    onTransferClick: canWriteLeads ? handleBulkTransferClick : undefined,
    onAddTagClick: canWriteLeads ? handleBulkAddTagClick : undefined,
    onChangeStageClick: canWriteLeads ? handleBulkChangeStageClick : undefined,
    onSetFollowUpClick: canWriteLeads ? handleBulkSetFollowUpClick : undefined,
    onVoidClick: canDeleteLeads ? handleBulkVoidClick : undefined,
    onAddLeadClick: canWriteLeads ? handleAddLeadClick : undefined,
  });

  const tableProps = useLeadTablePresenterProps({
    leads: filteredLeads,
    isLoading: isLoading || isFetching,
    searchQuery: searchValue,
    isAllSelected,
    isIndeterminate,
    hasSelectedLeads,
    selectedCount,
    totalCount: pagination?.total ?? filteredLeads.length,
    showSelectAllBanner,
    showSelection: canSelectLeads,
    onSelectAllChange: handleSelectAllChange,
    onSelectAllAcrossPages: handleSelectAllAcrossPages,
    onCheckboxChange: handleCheckboxChange,
    isLeadSelected,
    onEditClick: handleEditLead,
    onDeleteClick: handleDeleteLead,
    onRowClick: handleRowClick,
    onAssignLead: canWriteLeads ? handleAssignLead : undefined,
    onTransferLead: canWriteLeads ? setTransferLeadTarget : undefined,
    onVoidLead: canDeleteLeads ? handleVoidLead : undefined,
    onRestoreLead: canDeleteLeads ? handleRestoreLead : undefined,
    onDeleteForever: canDeleteLeads ? handleDeleteForever : undefined,
    isVoidedTab: activeTab === "Void",
    isVoiding: voidLead.isVoiding,
    isRestoring: restoreLead.isRestoring,
    isDeleting: deleteLead.isDeleting,
    teamMembers,
    isAssigning: updateLead.isUpdating,
    dateMode: leadListScope === "self" ? "assigned" : "created",
    onAddClick: canWriteLeads ? handleAddLeadClick : undefined,
    currentPage,
    totalPages,
    itemsPerPage,
    onPageChange: handlePageChange,
    onItemsPerPageChange: handleItemsPerPageChange,
  });

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="overflow-x-auto pb-4 pt-1 scrollbar-none">
        <div className="grid grid-cols-7 gap-6 min-w-75 w-full">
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
        <LeadToolbarPresenter {...toolbarProps} />

        <LeadTablePresenter {...tableProps} />

        <LeadFormDialogPresenter {...leadFormProps} />

        <BulkAssignDialogPresenter {...assignDialogProps} />
        <BulkTransferDialogPresenter {...transferDialogProps} />
        <SingleTransferDialogPresenter
          isOpen={Boolean(transferLeadTarget)}
          onOpenChange={(open) => !open && setTransferLeadTarget(null)}
          teamMembers={teamMembers}
          leadName={transferLeadTarget?.contact_name || "this lead"}
          onTransfer={handleSingleTransfer}
          isTransferring={transferLead.isTransferring}
        />
        <BulkStageDialogPresenter {...stageDialogProps} />
        <BulkTagDialogPresenter {...tagDialogProps} />
        <BulkFollowUpDialogPresenter {...followUpDialogProps} />
        <VoidLeadDialogPresenter {...voidDialogProps} />
      </div>
    </div>
  );
}

