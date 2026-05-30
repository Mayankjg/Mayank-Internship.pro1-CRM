"use client";

import React, { useState, useMemo } from "react";
import { toast } from "sonner";
import { DragEndEvent, DragStartEvent } from "@dnd-kit/core";
import type { Deal } from "@/types/deal";
import { DealHeaderPresenter } from "../presenters/deal-header.presenter";
import { DealFiltersPresenter } from "../presenters/deal-filters.presenter";
import { DealTablePresenter } from "../presenters/deal-table.presenter";
import { DealKanbanPresenter } from "../presenters/deal-kanban.presenter";
import { DealFormDialogPresenter } from "../presenters/deal-form-dialog.presenter";
import { DealDeleteDialogPresenter } from "../presenters/deal-delete-dialog.presenter";

// Initial mock data matching the screenshot
const INITIAL_DEALS: Deal[] = [
  {
    id: "5",
    title: "Deal 5",
    amount: 70000,
    contact: "-",
    activity: "-",
    stage: "Negotiation",
    status: "OPEN",
    lastUpdated: "Apr 24, 2026",
    deleted: false,
  },
  {
    id: "4",
    title: "Deal 4",
    amount: 30000,
    contact: "-",
    activity: "-",
    stage: "Contacted",
    status: "OPEN",
    lastUpdated: "Apr 24, 2026",
    deleted: false,
  },
  {
    id: "3",
    title: "Deal 3",
    amount: 99999,
    contact: "-",
    activity: "-",
    stage: "Proposal",
    status: "OPEN",
    lastUpdated: "Apr 24, 2026",
    deleted: false,
  },
  {
    id: "2",
    title: "Deal 2",
    amount: 500000,
    contact: "-",
    activity: "-",
    stage: "Contacted",
    status: "OPEN",
    lastUpdated: "Apr 24, 2026",
    deleted: false,
  },
  {
    id: "1",
    title: "Deal 1",
    amount: 200000,
    contact: "-",
    activity: "-",
    stage: "New",
    status: "OPEN",
    lastUpdated: "Apr 24, 2026",
    deleted: false,
  },
];

const STAGES: Deal["stage"][] = ["New", "Contacted", "Proposal", "Negotiation", "Won", "Lost"];

export function DealListContainer() {
  const [deals, setDeals] = useState<Deal[]>(INITIAL_DEALS);
  const [viewMode, setViewMode] = useState<"kanban" | "table">("table");

  // Drag and Drop States
  const [draggedDealId, setDraggedDealId] = useState<string | null>(null);

  const handleDragStart = (event: DragStartEvent) => {
    setDraggedDealId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setDraggedDealId(null);
    if (!over) return;

    const dealId = String(active.id);
    const overId = String(over.id);

    // Check if dropping directly onto a stage column
    const isStage = STAGES.some((s) => s.toLowerCase() === overId.toLowerCase());

    if (isStage) {
      const matchedStage = STAGES.find((s) => s.toLowerCase() === overId.toLowerCase());
      if (matchedStage) {
        moveDealStage(dealId, matchedStage as Deal["stage"]);
      }
    } else {
      // Dropped onto another deal card. Find that target deal's stage.
      const targetDeal = deals.find((d) => d.id === overId);
      if (targetDeal) {
        moveDealStage(dealId, targetDeal.stage);
      }
    }
  };

  // Filters State
  const [searchQuery, setSearchQuery] = useState("");
  const [pipelineFilter, setPipelineFilter] = useState("default");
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
  const [formContact, setFormContact] = useState("-");
  const [formActivity, setFormActivity] = useState("-");
  const [formStage, setFormStage] = useState<Deal["stage"]>("New");

  // Delete dialog State
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteDealId, setDeleteDealId] = useState<string | null>(null);

  // Filtered Deals calculation
  const filteredDeals = useMemo(() => {
    return deals.filter((deal) => {
      // Deleted filter
      if (deal.deleted !== showDeleted) return false;

      // Search filter: matches title or contact
      const matchesSearch =
        deal.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        deal.contact.toLowerCase().includes(searchQuery.toLowerCase());

      // Stage filter
      const matchesStage =
        stageFilter === "all" ||
        deal.stage.toLowerCase() === stageFilter.toLowerCase();

      return matchesSearch && matchesStage;
    });
  }, [deals, searchQuery, stageFilter, showDeleted]);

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
    setFormContact("-");
    setFormActivity("-");
    setFormStage("New");
    setIsAddEditOpen(true);
  };

  // Open Form modal for Edit Deal
  const handleEditClick = (deal: Deal) => {
    setCurrentDeal(deal);
    setFormTitle(deal.title);
    setFormAmount(deal.amount);
    setFormContact(deal.contact);
    setFormActivity(deal.activity);
    setFormStage(deal.stage);
    setIsAddEditOpen(true);
  };

  // Save Add/Edit Deal
  const handleSaveDeal = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formTitle.trim()) {
      toast.error("Title is required");
      return;
    }

    if (formAmount <= 0) {
      toast.error("Amount must be greater than 0");
      return;
    }

    const today = new Date();
    const formattedDate = today.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    if (currentDeal) {
      // Edit mode
      setDeals((prev) =>
        prev.map((d) =>
          d.id === currentDeal.id
            ? {
                ...d,
                title: formTitle,
                amount: Number(formAmount),
                contact: formContact,
                activity: formActivity,
                stage: formStage,
                status: "OPEN",
                lastUpdated: formattedDate,
              }
            : d
        )
      );
      toast.success(`Deal "${formTitle}" updated successfully`);
    } else {
      // Add mode
      const newDeal: Deal = {
        id: (deals.length + 1).toString(),
        title: formTitle,
        amount: Number(formAmount),
        contact: formContact,
        activity: formActivity,
        stage: formStage,
        status: "OPEN",
        lastUpdated: formattedDate,
        deleted: false,
      };
      setDeals((prev) => [newDeal, ...prev]);
      toast.success(`Deal "${formTitle}" created successfully`);
    }

    setIsAddEditOpen(false);
  };

  // Delete Deal trigger
  const handleDeleteClick = (id: string) => {
    setDeleteDealId(id);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = () => {
    if (deleteDealId) {
      const dealToDelete = deals.find((d) => d.id === deleteDealId);
      setDeals((prev) =>
        prev.map((d) =>
          d.id === deleteDealId ? { ...d, deleted: true } : d
        )
      );
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(deleteDealId);
        return next;
      });
      toast.success(`Deal "${dealToDelete?.title}" moved to trash`);
    }
    setIsDeleteOpen(false);
    setDeleteDealId(null);
  };

  // Move stage quick handler for Kanban
  const moveDealStage = (dealId: string, newStage: Deal["stage"]) => {
    setDeals((prev) =>
      prev.map((d) => {
        if (d.id === dealId) {
          return {
            ...d,
            stage: newStage,
            status: "OPEN",
            lastUpdated: new Date().toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            }),
          };
        }
        return d;
      })
    );
    const deal = deals.find((d) => d.id === dealId);
    toast.success(`Moved "${deal?.title}" to stage: ${newStage}`);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header section */}
      <DealHeaderPresenter
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onAddClick={handleAddClick}
      />

      {/* Filters section */}
      <DealFiltersPresenter
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        pipelineFilter={pipelineFilter}
        onPipelineChange={setPipelineFilter}
        stageFilter={stageFilter}
        onStageChange={setStageFilter}
        showDeleted={showDeleted}
        onShowDeletedChange={setShowDeleted}
        stages={STAGES}
      />

      {/* Main Content Area: Switch between Kanban and Table */}
      {viewMode === "table" ? (
        /* TABLE VIEW */
        <DealTablePresenter
          deals={paginatedDeals}
          selectedIds={selectedIds}
          isAllSelected={isAllSelected}
          onSelectAll={handleSelectAll}
          onSelectRow={handleSelectRow}
          onEdit={handleEditClick}
          onDelete={handleDeleteClick}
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
          stages={STAGES}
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
        stages={STAGES}
        onSubmit={handleSaveDeal}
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