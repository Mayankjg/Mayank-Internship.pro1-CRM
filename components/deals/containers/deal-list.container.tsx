"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { DragEndEvent, DragStartEvent } from "@dnd-kit/core";
import type { UIDeal } from "@/types";
import {
  DEAL_STAGE,
  DEAL_STAGES,
  DEAL_TAB,
  DEAL_TABS,
  DEAL_TAB_STAGE,
  type DealStage,
  type DealTab,
  type DealTabCounts as ApiDealTabCounts,
} from "@/types";
import { DealHeaderPresenter } from "../presenters/deal-header.presenter";
import { DealFiltersPresenter } from "../presenters/deal-filters.presenter";
import { DealTablePresenter } from "../presenters/deal-table.presenter";
import { DealKanbanPresenter } from "../presenters/deal-kanban.presenter";
import { StatCardPresenter } from "../presenters/stat-card.presenter";
import {
  DealFormDialogPresenter,
  type DealProductRowValue,
} from "../presenters/deal-form-dialog.presenter";
import { DealDeleteDialogPresenter } from "../presenters/deal-delete-dialog.presenter";

import { useOrgStore } from "@/stores/org-store";
import { useMembers } from "@/hooks/use-member";
import { useProducts } from "@/hooks/use-product";
import { useCurrentPermissions } from "@/hooks/use-current-permissions";
import type { TeamMember } from "@/components/leads/presenters/lead-assign-dropdown.presenter";
import {
  useDeals,
  useCreateDeal,
  useUpdateDeal,
  useChangeDealStage,
  useDeleteDeal,
  type ListDealsParams,
} from "@/hooks/use-deal";

const DEAL_TAB_META: Record<DealTab, { color: string; icon: string }> = {
  [DEAL_TAB.ALL]:         { color: "bg-green-100",  icon: "handshake" },
  [DEAL_TAB.NEW]:         { color: "bg-blue-100",   icon: "activity" },
  [DEAL_TAB.PROPOSAL]:    { color: "bg-yellow-100", icon: "circle-dollar-sign" },
  [DEAL_TAB.NEGOTIATION]: { color: "bg-purple-100", icon: "circle-dollar-sign" },
  [DEAL_TAB.WON]:         { color: "bg-orange-100", icon: "trophy" },
  [DEAL_TAB.LOST]:        { color: "bg-red-100",    icon: "x-circle" },
};

const getDealTabCount = (tab: DealTab, counts?: ApiDealTabCounts | null) => {
  switch (tab) {
    case DEAL_TAB.ALL:
      return counts?.all ?? 0;
    case DEAL_TAB.NEW:
      return counts?.new ?? 0;
    case DEAL_TAB.PROPOSAL:
      return counts?.proposal ?? 0;
    case DEAL_TAB.NEGOTIATION:
      return counts?.negotiation ?? 0;
    case DEAL_TAB.WON:
      return counts?.won ?? 0;
    case DEAL_TAB.LOST:
      return counts?.lost ?? 0;
  }

  return 0;
};

export function DealListContainer() {
  const router = useRouter();
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId = activeOrg?.id || "";
  const { getModuleCapabilities } = useCurrentPermissions();
  const dealCapabilities = getModuleCapabilities("deals");
  const canWriteDeals = dealCapabilities.write;
  const canDeleteDeals = dealCapabilities.delete;
  const canSelectDeals = dealCapabilities.bulkWrite || dealCapabilities.bulkDelete;

  const [viewMode, setViewMode]   = useState<"kanban" | "table">("table");
  const [activeTab, setActiveTab] = useState<DealTab>(DEAL_TAB.ALL);
  const [searchQuery, setSearchQuery] = useState("");
  const [stageFilter, setStageFilter] = useState("all");
  const [assignedFilter, setAssignedFilter] = useState("all");
  const [productFilter, setProductFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  const dealListParams = useMemo<ListDealsParams>(() => {
    const params: ListDealsParams = {
      page:  currentPage,
      limit: rowsPerPage,
    };

    const selectedStage = stageFilter !== "all"
      ? (stageFilter as DealStage)
      : activeTab !== DEAL_TAB.ALL
        ? DEAL_TAB_STAGE[activeTab]
        : undefined;

    if (searchQuery.trim()) params.search = searchQuery.trim();
    if (selectedStage) params.stage = selectedStage;
    if (assignedFilter !== "all" && assignedFilter !== "unassigned") {
      params.assigned_to = assignedFilter;
    }

    return params;
  }, [activeTab, assignedFilter, currentPage, rowsPerPage, searchQuery, stageFilter]);

  const { data: dealsData, isLoading: isDealsLoading, isFetching: isDealsFetching } = useDeals(orgId, dealListParams);
  const baseDeals = useMemo(() => dealsData?.deals ?? [], [dealsData?.deals]);
  const [optimisticStages, setOptimisticStages] = useState<Record<string, DealStage>>({});
  const deals = useMemo(
    () => baseDeals.map((deal) => ({
      ...deal,
      stage: optimisticStages[deal.id] ?? deal.stage,
    })),
    [baseDeals, optimisticStages],
  );

  const membersQuery = useMembers(orgId);
  const teamMembers: TeamMember[] = useMemo(
    () => (membersQuery.data?.members ?? []).map((member) => ({
      id: member.user.id,
      name: member.user.name,
      role: member.role.name,
    })),
    [membersQuery.data?.members],
  );

  const productsQuery = useProducts(orgId);
  const productOptions = useMemo(
    () => (productsQuery.data?.products ?? []).map((product) => ({
      id: product.id,
      name: product.name,
      price: product.price.toString(),
      currency: product.currency,
    })),
    [productsQuery.data?.products],
  );

  const dealProductOptions = useMemo(
    () => productOptions.map((product) => ({
      id: product.id,
      name: product.name,
      meta: `${product.currency} ${product.price}`,
    })),
    [productOptions],
  );

  const contactsList = useMemo(() => {
    const map = new Map<string, string>();
    for (const deal of deals) {
      if (deal.contact_id) {
        map.set(deal.contact_id, deal.contact_name ?? "Unnamed Contact");
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [deals]);

  const tabCounts = useMemo(
    () => Object.fromEntries(
      DEAL_TABS.map((tab) => [tab, getDealTabCount(tab, dealsData?.tab_counts)]),
    ) as Record<DealTab, number>,
    [dealsData?.tab_counts],
  );

  const stats = useMemo(() => {
    const counts = dealsData?.tab_counts;

    return DEAL_TABS.map((tab) => ({
      title:  tab,
      value:  getDealTabCount(tab, counts).toString(),
      change: "0",
      ...DEAL_TAB_META[tab],
    }));
  }, [dealsData?.tab_counts]);

  const createDealMutation    = useCreateDeal(orgId);
  const updateDealMutation    = useUpdateDeal(orgId);
  const changeStageMutation   = useChangeDealStage(orgId);
  const deleteDealMutation    = useDeleteDeal(orgId);

  const [draggedDealId, setDraggedDealId] = useState<string | null>(null);

  const handleDragStart = (event: DragStartEvent) => {
    if (!dealCapabilities.mutateKanban) return;
    setDraggedDealId(String(event.active.id));
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    if (!dealCapabilities.mutateKanban) return;
    const { active, over } = event;
    setDraggedDealId(null);
    if (!over) return;

    const dealId = String(active.id);
    const overId  = String(over.id);

    const isStage = DEAL_STAGES.includes(overId as DealStage);

    if (isStage) {
      await moveDealStage(dealId, overId as DealStage);
    } else {
      const targetDeal = deals.find((d) => d.id === overId);
      if (targetDeal) {
        await moveDealStage(dealId, targetDeal.stage);
      }
    }
  };

  const moveDealStage = async (dealId: string, stage: DealStage) => {
    if (!dealCapabilities.changeStage) return;
    const deal = deals.find((item) => item.id === dealId);

    if (!deal || deal.stage === stage) return;

    const previousStage = optimisticStages[dealId];
    setOptimisticStages((currentStages) => ({ ...currentStages, [dealId]: stage }));

    try {
      await changeStageMutation.mutateAsync({ dealId, payload: { stage } });
    } catch (err) {
      setOptimisticStages((currentStages) => {
        const nextStages = { ...currentStages };
        if (previousStage) {
          nextStages[dealId] = previousStage;
        } else {
          delete nextStages[dealId];
        }
        return nextStages;
      });
      console.error("Failed to update deal stage:", err);
    }
  };

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [currentDeal, setCurrentDeal]     = useState<UIDeal | null>(null);

  const [formTitle,       setFormTitle]       = useState("");
  const [formAmount,      setFormAmount]      = useState("");
  const [formCurrency,    setFormCurrency]    = useState("INR");
  const [formProbability, setFormProbability] = useState("");
  const [formCloseDate,   setFormCloseDate]   = useState("");
  const [formContact,     setFormContact]     = useState("none");
  const [formAssignedTo,  setFormAssignedTo]  = useState("unassigned");
  const [formNotes,       setFormNotes]       = useState("");
  const [formStage,       setFormStage]       = useState<DealStage>(DEAL_STAGE.NEW);
  const [formLostReason,  setFormLostReason]  = useState("");
  const [formProducts,    setFormProducts]    = useState<DealProductRowValue[]>([]);

  const [isDeleteOpen,   setIsDeleteOpen]   = useState(false);
  const [deleteDealId,   setDeleteDealId]   = useState<string | null>(null);

  const filteredDeals = useMemo(() => {
    return deals.filter((deal) => {
      const matchesTab =
        activeTab === DEAL_TAB.ALL ||
        deal.stage === DEAL_TAB_STAGE[activeTab];

      const matchesSearch =
        deal.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (deal.contact_name ?? "").toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStage =
        stageFilter === "all" || deal.stage === stageFilter;

      const matchesAssigned =
        assignedFilter === "all" ||
        (assignedFilter === "unassigned" ? !deal.assigned_to : deal.assigned_to === assignedFilter);

      const matchesProduct =
        productFilter === "all" ||
        deal.products.some((product) => product.product_id === productFilter);

      return matchesTab &&
        matchesSearch &&
        matchesStage &&
        matchesAssigned &&
        matchesProduct;
    });
  }, [
    activeTab,
    assignedFilter,
    deals,
    productFilter,
    searchQuery,
    stageFilter,
  ]);

  const clearDealFilters = () => {
    setStageFilter("all");
    setAssignedFilter("all");
    setProductFilter("all");
    setCurrentPage(1);
  };

  const hasClientOnlyFilter = productFilter !== "all" || assignedFilter === "unassigned";
  const totalRows = hasClientOnlyFilter
    ? filteredDeals.length
    : dealsData?.pagination?.total ?? filteredDeals.length;
  const totalPages = hasClientOnlyFilter
    ? Math.ceil(totalRows / rowsPerPage) || 1
    : dealsData?.pagination?.total_pages ?? 1;
  const paginatedDeals = filteredDeals;

  const handleSelectAll = (checked: boolean) => {
    setSelectedIds(checked ? new Set(paginatedDeals.map((d) => d.id)) : new Set());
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

  const isAllSelected = useMemo(
    () => paginatedDeals.length > 0 && paginatedDeals.every((d) => selectedIds.has(d.id)),
    [paginatedDeals, selectedIds],
  );

  const handleAddClick = () => {
    if (!canWriteDeals) return;
    setCurrentDeal(null);
    setFormTitle("");
    setFormAmount("");
    setFormCurrency("INR");
    setFormProbability("");
    setFormCloseDate("");
    setFormContact("none");
    setFormAssignedTo("unassigned");
    setFormNotes("");
    setFormStage(DEAL_STAGE.NEW);
    setFormLostReason("");
    setFormProducts([]);
    setIsAddEditOpen(true);
  };

  const handleEditClick = (deal: UIDeal) => {
    if (!canWriteDeals) return;
    setCurrentDeal(deal);
    setFormTitle(deal.title);
    setFormAmount(deal.value.toString());
    setFormCurrency(deal.currency || "INR");
    setFormProbability(deal.probability?.toString() ?? "");
    setFormCloseDate(deal.close_date ?? "");
    setFormContact(deal.contact_id ?? "none");
    setFormAssignedTo(deal.assigned_to ?? "unassigned");
    setFormNotes(deal.notes ?? "");
    setFormStage(deal.stage);
    setFormLostReason(deal.lost_reason ?? "");
    setFormProducts([]);
    setIsAddEditOpen(true);
  };

  const handleSaveDeal = async () => {
    if (!canWriteDeals) return;
    const amount = Number(formAmount);
    const probability = formProbability ? Number(formProbability) : undefined;

    if (!formTitle.trim()) { toast.error("Title is required"); return; }
    if (amount <= 0)        { toast.error("Amount must be greater than 0"); return; }

    const contact_id = formContact !== "none" ? formContact : null;
    const assigned_to = formAssignedTo !== "unassigned" ? formAssignedTo : null;
    const products = formProducts
      .filter((product) => product.product_id.trim())
      .map((product) => ({
        product_id: product.product_id.trim(),
        quantity: Number(product.quantity) || 1,
        ...(product.unit_price !== "" ? { unit_price: Number(product.unit_price) } : {}),
        ...(product.discount !== "" ? { discount: Number(product.discount) } : {}),
        ...(product.note.trim() ? { note: product.note.trim() } : {}),
      }));

    try {
      if (currentDeal) {
        await updateDealMutation.mutateAsync({
          dealId:  currentDeal.id,
          payload: {
            title:       formTitle,
            value:       amount,
            currency:    formCurrency,
            probability,
            close_date:  formCloseDate || undefined,
            contact_id,
            assigned_to,
            notes:       formNotes || undefined,
            lost_reason: formStage === DEAL_STAGE.LOST ? formLostReason || undefined : undefined,
          },
        });

        if (formStage !== currentDeal.stage) {
          await changeStageMutation.mutateAsync({
            dealId:  currentDeal.id,
            payload: { stage: formStage },
          });
        }
      } else {
        await createDealMutation.mutateAsync({
          title:       formTitle,
          value:       amount,
          currency:    formCurrency,
          probability,
          close_date:  formCloseDate || undefined,
          contact_id,
          assigned_to,
          stage:       formStage,
          notes:       formNotes || undefined,
          ...(products.length > 0 ? { products } : {}),
        });
      }
      setIsAddEditOpen(false);
    } catch (err) {
      console.error("Failed to save deal:", err);
    }
  };

  const handleDeleteClick = (id: string) => {
    if (!canDeleteDeals) return;
    setDeleteDealId(id);
    setIsDeleteOpen(true);
  };

  const handleRowClick = (deal: UIDeal) => {
    router.push(`/deals/${deal.id}`);
  };

  const handleAssignDeal = async (dealId: string, memberId: string | null) => {
    if (!dealCapabilities.assign) return;
    try {
      await updateDealMutation.mutateAsync({
        dealId,
        payload: { assigned_to: memberId ?? undefined },
      });
    } catch (err) {
      console.error("Failed to assign deal:", err);
    }
  };

  const handleConfirmDelete = async () => {
    if (!canDeleteDeals) return;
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

  return (
    <div className="space-y-6">
      <div className="overflow-x-auto pb-4 pt-1 scrollbar-none">
        <div className="grid grid-cols-6 gap-6 min-w-[960px] w-full">
          {stats.map((item, index) => (
            <StatCardPresenter
              key={item.title}
              {...item}
              showConnector={index < stats.length - 1}
            />
          ))}
        </div>
      </div>

      <div className="bg-white border border-[#e2e6f0] overflow-hidden shadow-sm">
        <div className="p-5 space-y-4">
          <DealHeaderPresenter
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            activeTab={activeTab}
            onTabChange={(tab) => { setActiveTab(tab); setCurrentPage(1); }}
            counts={tabCounts}
            onAddClick={canWriteDeals ? handleAddClick : undefined}
          />

          <DealFiltersPresenter
            searchQuery={searchQuery}
            onSearchChange={(value) => { setSearchQuery(value); setCurrentPage(1); }}
            stageFilter={stageFilter}
            onStageChange={(value) => { setStageFilter(value); setCurrentPage(1); }}
            assignedFilter={assignedFilter}
            onAssignedChange={(value) => { setAssignedFilter(value); setCurrentPage(1); }}
            productFilter={productFilter}
            onProductChange={(value) => { setProductFilter(value); setCurrentPage(1); }}
            onClearFilters={clearDealFilters}
            stages={DEAL_STAGES}
            assignedToOptions={teamMembers}
            productOptions={dealProductOptions}
          />
        </div>

        {viewMode === "table" ? (
          <DealTablePresenter
            deals={paginatedDeals}
            isLoading={isDealsLoading || isDealsFetching}
            searchQuery={searchQuery}
            selectedIds={selectedIds}
            isAllSelected={isAllSelected}
            onSelectAll={handleSelectAll}
            onSelectRow={handleSelectRow}
            showSelection={canSelectDeals}
            onEdit={canWriteDeals ? handleEditClick : undefined}
            onDelete={canDeleteDeals ? handleDeleteClick : undefined}
            onRowClick={handleRowClick}
            onAssignDeal={dealCapabilities.assign ? handleAssignDeal : undefined}
            teamMembers={teamMembers}
            isAssigning={updateDealMutation.isPending}
            onAddClick={canWriteDeals ? handleAddClick : undefined}
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalRows}
            itemsPerPage={rowsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={(size) => { setRowsPerPage(size); setCurrentPage(1); }}
          />
        ) : (
          <DealKanbanPresenter
            filteredDeals={filteredDeals}
            deals={deals}
            stages={DEAL_STAGES}
            draggedDealId={draggedDealId}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            openEditModal={canWriteDeals ? handleEditClick : undefined}
            triggerDelete={canDeleteDeals ? handleDeleteClick : undefined}
            canDrag={dealCapabilities.mutateKanban}
          />
        )}
      </div>

      <DealFormDialogPresenter
        isOpen={isAddEditOpen}
        onOpenChange={setIsAddEditOpen}
        deal={currentDeal}
        formTitle={formTitle}
        onFormTitleChange={setFormTitle}
        formAmount={formAmount}
        onFormAmountChange={setFormAmount}
        formCurrency={formCurrency}
        onFormCurrencyChange={setFormCurrency}
        formProbability={formProbability}
        onFormProbabilityChange={setFormProbability}
        formCloseDate={formCloseDate}
        onFormCloseDateChange={setFormCloseDate}
        formContact={formContact}
        onFormContactChange={setFormContact}
        formAssignedTo={formAssignedTo}
        onFormAssignedToChange={setFormAssignedTo}
        formNotes={formNotes}
        onFormNotesChange={setFormNotes}
        formStage={formStage}
        onFormStageChange={setFormStage}
        formLostReason={formLostReason}
        onFormLostReasonChange={setFormLostReason}
        formProducts={formProducts}
        productOptions={productOptions}
        teamMembers={teamMembers}
        onAddProduct={() =>
          setFormProducts((prev) => [
            ...prev,
            { product_id: "", quantity: 1, unit_price: "", discount: "", note: "" },
          ])
        }
        onRemoveProduct={(index) =>
          setFormProducts((prev) => prev.filter((_, itemIndex) => itemIndex !== index))
        }
        onProductChange={(index, field, value) =>
          setFormProducts((prev) =>
            prev.map((product, itemIndex) => {
              if (itemIndex !== index) return product;
              return {
                ...product,
                [field]: field === "quantity" ? Number(value) || 1 : value,
              };
            })
          )
        }
        stages={DEAL_STAGES}
        contacts={contactsList}
        onSubmit={handleSaveDeal}
        isSubmitting={createDealMutation.isPending || updateDealMutation.isPending || changeStageMutation.isPending}
      />

      <DealDeleteDialogPresenter
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onConfirm={handleConfirmDelete}
        isDeleting={deleteDealMutation.isPending}
      />

      <style>{`
        .kanban-scrollbar::-webkit-scrollbar { display: block !important; height: 10px !important; }
        .kanban-scrollbar::-webkit-scrollbar-track { background: rgba(0,0,0,0.04) !important; border-radius: 10px !important; }
        .kanban-scrollbar::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.15) !important; border-radius: 10px !important; border: 2px solid transparent !important; background-clip: padding-box !important; }
        .kanban-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(0,0,0,0.3) !important; border: 2px solid transparent !important; background-clip: padding-box !important; }
        .dark .kanban-scrollbar::-webkit-scrollbar-track { background: rgba(255,255,255,0.03) !important; }
        .dark .kanban-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.15) !important; border: 2px solid transparent !important; background-clip: padding-box !important; }
        .dark .kanban-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.3) !important; border: 2px solid transparent !important; background-clip: padding-box !important; }
        .kanban-scrollbar { -ms-overflow-style: auto !important; scrollbar-width: thin !important; scrollbar-color: rgba(0,0,0,0.15) transparent !important; }
        .dark .kanban-scrollbar { scrollbar-color: rgba(255,255,255,0.15) transparent !important; }
      `}</style>
    </div>
  );
}

