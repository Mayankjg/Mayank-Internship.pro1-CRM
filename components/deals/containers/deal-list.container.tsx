"use client";

import React, { useState, useMemo } from "react";
import { toast } from "sonner";
import { DragEndEvent, DragStartEvent } from "@dnd-kit/core";
import { DEFAULT_DEAL_STAGES, type Deal } from "@/types/deal";
import { DealHeaderPresenter, type DealTab } from "../presenters/deal-header.presenter";
import { DealFiltersPresenter } from "../presenters/deal-filters.presenter";
import { DealTablePresenter } from "../presenters/deal-table.presenter";
import { DealKanbanPresenter } from "../presenters/deal-kanban.presenter";
import { DealFormDialogPresenter } from "../presenters/deal-form-dialog.presenter";
import { DealDeleteDialogPresenter } from "../presenters/deal-delete-dialog.presenter";

import { useOrgStore } from "@/stores/org-store";
import {
  useDeals,
  useCreateDeal,
  useUpdateDeal,
  useUpdateDealStage,
  useDeleteDeal,
} from "@/hooks/use-deal";

export function DealListContainer() {
  // Get active organization
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId = activeOrg?.id || "";

  // View mode state
  const [viewMode, setViewMode] = useState<"kanban" | "table">("table");
  const [activeTab, setActiveTab] = useState<DealTab>("All");

  // Static stages (no API fetch)
  const stages = DEFAULT_DEAL_STAGES;

  // Fetch deals from API
  const { data: dealsData = [], isLoading: isDealsLoading } = useDeals(orgId, undefined, stages);


  // Extract contacts from deals data for Add/Edit Form
  const contactsList = useMemo(() => {
    const uniqueContactsMap = new Map<string, string>();
    for (const deal of dealsData) {
      if (deal.contactId) {
        uniqueContactsMap.set(deal.contactId, deal.contact || "Unnamed Contact");
      }
    }
    return Array.from(uniqueContactsMap.entries()).map(([id, name]) => ({
      id,
      name,
    }));
  }, [dealsData]);

  const deals = dealsData;

  const tabCounts = useMemo(() => ({
    All: deals.length,
    Open: deals.filter((deal) => deal.status === "OPEN").length,
    Won: deals.filter((deal) => deal.status === "WON").length,
    Lost: deals.filter((deal) => deal.status === "LOST").length,
  }), [deals]);

  // CRUD Mutations
  const createDealMutation = useCreateDeal(orgId);
  const updateDealMutation = useUpdateDeal(orgId);
  const updateDealStageMutation = useUpdateDealStage(orgId);
  const deleteDealMutation = useDeleteDeal(orgId);

  // Drag and Drop States
  const [draggedDealId, setDraggedDealId] = useState<string | null>(null);

  const handleDragStart = (event: DragStartEvent) => {
    setDraggedDealId(String(event.active.id));
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setDraggedDealId(null);
    if (!over) return;

    const dealId = String(active.id);
    const overId = String(over.id);

    // Check if dropping directly onto a stage column
    const isStage = stages.some((s) => String(s.id) === overId);

    if (isStage) {
      const matchedStage = stages.find((s) => String(s.id) === overId);
      if (matchedStage) {
        await moveDealStage(dealId, String(matchedStage.id));
      }
    } else {
      // Dropped onto another deal card. Find that target deal's stage.
      const targetDeal = deals.find((d) => String(d.id) === overId);
      if (targetDeal) {
        await moveDealStage(dealId, targetDeal.stageId || "");
      }
    }
  };

  // Move stage handler via API
  const moveDealStage = async (dealId: string, newStageId: string) => {
    if (!newStageId) return;
    const matchedStage = stages.find((s) => String(s.id) === String(newStageId));
    const stageName = matchedStage ? matchedStage.name.toLowerCase() : "";

    try {
      await updateDealStageMutation.mutateAsync({
        id: dealId,
        payload: { 
          stage_id: newStageId,
          stage: stageName,
        },
      });
    } catch (err) {
      console.error("Failed to update deal stage:", err);
    }
  };

  // Filters State
  const [searchQuery, setSearchQuery] = useState("");
  const [stageFilter, setStageFilter] = useState("all");
  const [showDeleted, setShowDeleted] = useState(false);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  // Table Row Selection State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Modal Dialogs States
  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [currentDeal, setCurrentDeal] = useState<Deal | null>(null);

  // Form Field States
  const [formTitle, setFormTitle] = useState("");
  const [formAmount, setFormAmount] = useState(0);
  const [formContact, setFormContact] = useState("none");
  const [formActivity, setFormActivity] = useState("");
  const [formStage, setFormStage] = useState("");

  // Delete dialog State
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteDealId, setDeleteDealId] = useState<string | null>(null);

  // Filtered Deals calculation
  const filteredDeals = useMemo(() => {
    return deals.filter((deal) => {
      // Deleted filter
      if (deal.deleted !== showDeleted) return false;

      const matchesTab =
        activeTab === "All" ||
        deal.status === activeTab.toUpperCase();

      // Search filter: matches title or contact name
      const matchesSearch =
        deal.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        deal.contact.toLowerCase().includes(searchQuery.toLowerCase());

      // Stage filter
      const matchesStage =
        stageFilter === "all" ||
        String(deal.stageId) === String(stageFilter);

      return matchesTab && matchesSearch && matchesStage;
    });
  }, [activeTab, deals, searchQuery, stageFilter, showDeleted]);

  // Paginated Deals slice
  const totalRows = filteredDeals.length;
  const totalPages = Math.ceil(totalRows / rowsPerPage) || 1;
  const paginatedDeals = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    return filteredDeals.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredDeals, currentPage, rowsPerPage]);

  // Checkbox functions
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allIds = paginatedDeals.map((d) => d.id);
      setSelectedIds(new Set(allIds));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    const next = new Set(selectedIds);
    if (checked) {
      next.add(id);
    } else {
      next.delete(id);
    }
    setSelectedIds(next);
  };

  const isAllSelected = useMemo(() => {
    if (paginatedDeals.length === 0) return false;
    return paginatedDeals.every((d) => selectedIds.has(d.id));
  }, [paginatedDeals, selectedIds]);

  // Open Form modal for Add Deal
  const handleAddClick = () => {
    setCurrentDeal(null);
    setFormTitle("");
    setFormAmount(0);
    setFormContact("none");
    setFormActivity("");
    setFormStage(stages[0]?.id || "");
    setIsAddEditOpen(true);
  };

  // Open Form modal for Edit Deal
  const handleEditClick = (deal: Deal) => {
    setCurrentDeal(deal);
    setFormTitle(deal.title);
    setFormAmount(deal.amount);
    setFormContact(deal.contactId || "none");
    setFormActivity(deal.activity === "-" ? "" : deal.activity);
    setFormStage(deal.stageId || "");
    setIsAddEditOpen(true);
  };

  // Save Add/Edit Deal
  const handleSaveDeal = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formTitle.trim()) {
      toast.error("Title is required");
      return;
    }

    if (formAmount <= 0) {
      toast.error("Amount must be greater than 0");
      return;
    }

    if (!formStage) {
      toast.error("Stage is required");
      return;
    }

    const matchedStage = stages.find((s) => String(s.id) === String(formStage));
    const stageName = matchedStage ? matchedStage.name.toLowerCase() : "";

    const contactId = formContact && formContact !== "none" ? formContact : null;

    try {
      if (currentDeal) {
        // Edit mode
        await updateDealMutation.mutateAsync({
          id: currentDeal.id,
          payload: {
            title: formTitle,
            value: formAmount,
            contact_id: contactId,
            stage: stageName,
            stage_id: formStage,
            notes: formActivity || null,
          },
        });
      } else {
        // Add mode
        await createDealMutation.mutateAsync({
          title: formTitle,
          value: formAmount,
          contact_id: contactId,
          stage: stageName,
          stage_id: formStage,
          notes: formActivity || null,
        });
      }
      setIsAddEditOpen(false);
    } catch (err) {
      console.error("Failed to save deal:", err);
    }
  };

  // Delete Deal trigger
  const handleDeleteClick = (id: string) => {
    setDeleteDealId(id);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (deleteDealId) {
      try {
        await deleteDealMutation.mutateAsync(deleteDealId);
        setSelectedIds((prev) => {
          const next = new Set(prev);
          next.delete(deleteDealId);
          return next;
        });
      } catch (err) {
        console.error("Failed to delete deal:", err);
      }
    }
    setIsDeleteOpen(false);
    setDeleteDealId(null);
  };

  const isLoading = isDealsLoading;

  return (
    <div className="flex flex-col">
      <div className="p-5 border border-[#e2e6f0] border-b-0 bg-white space-y-4">
        <DealHeaderPresenter
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          activeTab={activeTab}
          onTabChange={(tab) => {
            setActiveTab(tab);
            setCurrentPage(1);
          }}
          counts={tabCounts}
          onAddClick={handleAddClick}
        />

        <DealFiltersPresenter
          searchQuery={searchQuery}
          onSearchChange={(value) => {
            setSearchQuery(value);
            setCurrentPage(1);
          }}
          pipelineFilter=""
          onPipelineChange={() => setStageFilter("all")}
          stageFilter={stageFilter}
          onStageChange={(value) => {
            setStageFilter(value);
            setCurrentPage(1);
          }}
          showDeleted={showDeleted}
          onShowDeletedChange={(value) => {
            setShowDeleted(value);
            setCurrentPage(1);
          }}
          stages={stages}
          pipelines={[]}
        />
      </div>

      {/* Main Content Area: Switch between Kanban and Table */}
      {viewMode === "table" ? (
        /* TABLE VIEW */
        <DealTablePresenter
          deals={paginatedDeals}
          isLoading={isLoading}
          searchQuery={searchQuery}
          selectedIds={selectedIds}
          isAllSelected={isAllSelected}
          onSelectAll={handleSelectAll}
          onSelectRow={handleSelectRow}
          onEdit={handleEditClick}
          onDelete={handleDeleteClick}
          onAddClick={handleAddClick}
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalRows}
          itemsPerPage={rowsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={(size) => {
            setRowsPerPage(size);
            setCurrentPage(1);
          }}
        />
      ) : (
        /* KANBAN VIEW */
        <DealKanbanPresenter
          filteredDeals={filteredDeals}
          deals={deals}
          stages={stages}
          draggedDealId={draggedDealId}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          openEditModal={handleEditClick}
          triggerDelete={handleDeleteClick}
        />
      )}

      {/* Add / Edit Deal Modal Dialog */}
      <DealFormDialogPresenter
        isOpen={isAddEditOpen}
        onOpenChange={setIsAddEditOpen}
        deal={currentDeal}
        formTitle={formTitle}
        onFormTitleChange={setFormTitle}
        formAmount={formAmount}
        onFormAmountChange={setFormAmount}
        formContact={formContact}
        onFormContactChange={setFormContact}
        formActivity={formActivity}
        onFormActivityChange={setFormActivity}
        formStage={formStage}
        onFormStageChange={setFormStage}
        stages={stages}
        contacts={contactsList}
        onSubmit={handleSaveDeal}
        isSubmitting={createDealMutation.isPending || updateDealMutation.isPending}
      />

      {/* Delete Confirmation Dialog */}
      <DealDeleteDialogPresenter
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onConfirm={handleConfirmDelete}
      />

      <style>{`
        .kanban-scrollbar::-webkit-scrollbar {
          display: block !important;
          height: 10px !important;
        }
        .kanban-scrollbar::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.04) !important;
          border-radius: 10px !important;
        }
        .kanban-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(0, 0, 0, 0.15) !important;
          border-radius: 10px !important;
          border: 2px solid transparent !important;
          background-clip: padding-box !important;
        }
        .kanban-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(0, 0, 0, 0.3) !important;
          border: 2px solid transparent !important;
          background-clip: padding-box !important;
        }
        .dark .kanban-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.03) !important;
        }
        .dark .kanban-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.15) !important;
          border: 2px solid transparent !important;
          background-clip: padding-box !important;
        }
        .dark .kanban-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.3) !important;
          border: 2px solid transparent !important;
          background-clip: padding-box !important;
        }
        .kanban-scrollbar {
          -ms-overflow-style: auto !important;
          scrollbar-width: thin !important;
          scrollbar-color: rgba(0, 0, 0, 0.15) transparent !important;
        }
        .dark .kanban-scrollbar {
          scrollbar-color: rgba(255, 255, 255, 0.15) transparent !important;
        }
      `}</style>
    </div>
  );
}
