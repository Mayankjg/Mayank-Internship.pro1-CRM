"use client";

import React, { useState, useMemo } from "react";
import { toast } from "sonner";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  SlidersHorizontal,
  LayoutGrid,
  List,
  Handshake,
  DollarSign,
  ArrowRight,
  Info,
} from "lucide-react";

// UI Imports
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

// Deal Interface
interface Deal {
  id: string;
  title: string;
  amount: number;
  contact: string;
  activity: string;
  stage: "New" | "Contacted" | "Proposal" | "Negotiation" | "Won" | "Lost";
  status: "OPEN";
  lastUpdated: string;
  deleted: boolean;
}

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

export default function DealsPage() {
  const [deals, setDeals] = useState<Deal[]>(INITIAL_DEALS);
  const [viewMode, setViewMode] = useState<"kanban" | "table">("table");

  // Drag and Drop States
  const [draggedDealId, setDraggedDealId] = useState<string | null>(null);
  const [draggedOverStage, setDraggedOverStage] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, dealId: string) => {
    setDraggedDealId(dealId);
    e.dataTransfer.setData("text/plain", dealId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent, stage: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDragEnter = (e: React.DragEvent, stage: string) => {
    e.preventDefault();
    setDraggedOverStage(stage);
  };

  const handleDragLeave = () => {
    setDraggedOverStage(null);
  };

  const handleDrop = (e: React.DragEvent, targetStage: Deal["stage"]) => {
    e.preventDefault();
    setDraggedOverStage(null);
    const dealId = e.dataTransfer.getData("text/plain") || draggedDealId;
    if (dealId) {
      moveDealStage(dealId, targetStage);
      setDraggedDealId(null);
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
  const openAddModal = () => {
    setCurrentDeal(null);
    setFormTitle("");
    setFormAmount(0);
    setFormContact("-");
    setFormActivity("-");
    setFormStage("New");
    setIsAddEditOpen(true);
  };

  // Open Form modal for Edit Deal
  const openEditModal = (deal: Deal) => {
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
  const triggerDelete = (id: string) => {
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

  // Format currency in INR
  const formatINR = (value: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(value) + " INR";
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-slate-50 flex items-center gap-2">
            <Handshake className="h-8 w-8 text-primary" /> Deals Pipeline
          </h1>
          <p className="text-gray-500 dark:text-slate-400 mt-1">
            Manage your active deals and identify revenue opportunities.
          </p>
        </div>

        {/* View Switcher and Action Button */}
        <div className="flex items-center gap-3 w-full md:w-auto self-stretch md:self-auto">
          {/* Custom Switcher */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-0.5 flex items-center bg-slate-50/50 dark:bg-slate-900/50 h-9">
            <button
              onClick={() => setViewMode("kanban")}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer h-full ${
                viewMode === "kanban"
                  ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm border border-slate-200/40"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Kanban
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer h-full ${
                viewMode === "table"
                  ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm border border-slate-200/40"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              <List className="h-3.5 w-3.5" /> Table
            </button>
          </div>

          <Button
            onClick={openAddModal}
            className="bg-black hover:bg-zinc-800 text-white dark:bg-slate-50 dark:text-slate-950 dark:hover:bg-slate-100 rounded-lg px-4 h-9 shadow-sm cursor-pointer flex-1 md:flex-initial justify-center"
          >
            <Plus className="h-4 w-4 mr-1" /> New Deal
          </Button>
        </div>
      </div>

      {/* Filters section */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 shadow-xs flex flex-col gap-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
          {/* SEARCH block */}
          <div className="md:col-span-2 flex flex-col gap-2">
            <span className="text-[10px] font-bold text-gray-400 dark:text-slate-505 tracking-wider uppercase">
              Search Deals
            </span>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title..."
                className="pl-9 h-9 border-gray-200 dark:border-slate-800 rounded-lg focus-visible:bg-white dark:focus-visible:bg-slate-900 transition-all text-sm bg-white dark:bg-slate-900"
              />
            </div>
          </div>

          {/* PIPELINE block */}
          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-bold text-gray-400 dark:text-slate-550 tracking-wider uppercase">
              Pipeline
            </span>
            <Select value={pipelineFilter} onValueChange={setPipelineFilter}>
              <SelectTrigger className="w-full border-gray-200 dark:border-slate-800 !h-9 rounded-lg text-sm text-gray-700 dark:text-slate-300 bg-white dark:bg-slate-900">
                <SelectValue placeholder="Select Pipeline" />
              </SelectTrigger>
              <SelectContent className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <SelectItem value="default">Default Pipeline</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* PIPELINE STAGE block */}
          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-bold text-gray-400 dark:text-slate-550 tracking-wider uppercase">
              Pipeline Stage
            </span>
            <Select value={stageFilter} onValueChange={setStageFilter}>
              <SelectTrigger className="w-full border-gray-200 dark:border-slate-800 !h-9 rounded-lg text-sm text-gray-700 dark:text-slate-300 bg-white dark:bg-slate-900">
                <SelectValue placeholder="Select Stage" />
              </SelectTrigger>
              <SelectContent className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <SelectItem value="all">All Stages</SelectItem>
                {STAGES.map((stg) => (
                  <SelectItem key={stg} value={stg.toLowerCase()}>
                    {stg}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Deleted / Advanced filter options */}
        <div className="flex items-center gap-3 pt-1 border-t border-slate-50 dark:border-slate-700/40">
          <Switch
            id="deleted-toggle"
            checked={showDeleted}
            onCheckedChange={setShowDeleted}
            size="sm"
            className="cursor-pointer"
          />
          <label
            htmlFor="deleted-toggle"
            className="text-sm font-semibold text-gray-600 dark:text-slate-300 cursor-pointer"
          >
            Show Deleted
          </label>
        </div>
      </div>

      {/* Main Content Area: Switch between Kanban and Table */}
      {viewMode === "table" ? (
        /* TABLE VIEW */
        <div className="flex flex-col gap-4">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xs overflow-x-auto">
            <Table>
              <TableHeader className="bg-gray-50/70 dark:bg-slate-900/30 border-b border-gray-200 dark:border-slate-700">
                <TableRow>
                  <TableHead className="w-[50px] pl-4 text-center">
                    <Checkbox
                      checked={isAllSelected}
                      onCheckedChange={handleSelectAll}
                      aria-label="Select all"
                      className="cursor-pointer"
                    />
                  </TableHead>
                  <TableHead className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider py-3.5">
                    Title
                  </TableHead>
                  <TableHead className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                    Amount
                  </TableHead>
                  <TableHead className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                    Contact
                  </TableHead>
                  <TableHead className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                    Activity
                  </TableHead>
                  <TableHead className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                    Stage
                  </TableHead>
                  <TableHead className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                    Status
                  </TableHead>
                  <TableHead className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                    Last Updated
                  </TableHead>
                  <TableHead className="w-[100px] text-right pr-4">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedDeals.length > 0 ? (
                  paginatedDeals.map((deal) => (
                    <TableRow
                      key={deal.id}
                      className="hover:bg-gray-50/30 dark:hover:bg-slate-900/10 border-b border-gray-100 dark:border-slate-700/50 last:border-b-0 transition-colors"
                    >
                      <TableCell className="pl-4 text-center">
                        <Checkbox
                          checked={selectedIds.has(deal.id)}
                          onCheckedChange={(checked) =>
                            handleSelectRow(deal.id, !!checked)
                          }
                          aria-label={`Select ${deal.title}`}
                          className="cursor-pointer"
                        />
                      </TableCell>
                      <TableCell className="py-4 font-semibold text-slate-900 dark:text-slate-50">
                        <button
                          onClick={() => openEditModal(deal)}
                          className="hover:underline font-semibold text-left cursor-pointer transition-all duration-150 text-slate-850 dark:text-slate-100"
                        >
                          {deal.title}
                        </button>
                      </TableCell>
                      <TableCell className="text-slate-700 dark:text-slate-300 font-mono font-medium">
                        {formatINR(deal.amount)}
                      </TableCell>
                      <TableCell className="text-slate-500 dark:text-slate-400">
                        {deal.contact}
                      </TableCell>
                      <TableCell className="text-slate-350 dark:text-slate-600 font-semibold">
                        {deal.activity}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`h-5 font-semibold text-[11px] px-2.5 rounded-full border ${
                            deal.stage === "Negotiation"
                              ? "bg-purple-55/10 text-purple-700 border-purple-200 dark:bg-purple-950/20 dark:text-purple-300 dark:border-purple-800"
                              : deal.stage === "Proposal"
                              ? "bg-amber-55/10 text-amber-700 border-amber-250 dark:bg-amber-950/20 dark:text-amber-300 dark:border-amber-800"
                              : deal.stage === "Contacted"
                              ? "bg-blue-55/10 text-blue-700 border-blue-200 dark:bg-blue-950/20 dark:text-blue-300 dark:border-blue-800"
                              : deal.stage === "Won"
                              ? "bg-green-55/10 text-green-700 border-green-200 dark:bg-green-950/20 dark:text-green-300 dark:border-green-800"
                              : deal.stage === "Lost"
                              ? "bg-red-55/10 text-red-700 border-red-200 dark:bg-red-950/20 dark:text-red-300 dark:border-red-800"
                              : "bg-gray-55/10 text-slate-700 border-slate-200 dark:bg-slate-800/40 dark:text-slate-300 dark:border-slate-700"
                          }`}
                        >
                          {deal.stage}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className="h-5 font-semibold text-[10px] px-2 rounded border bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/25 dark:text-blue-300 dark:border-blue-800"
                        >
                          {deal.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-slate-500 dark:text-slate-400 font-medium">
                        {deal.lastUpdated}
                      </TableCell>
                      <TableCell className="text-right pr-4 space-x-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => openEditModal(deal)}
                          title="Edit Deal"
                          className="text-gray-500 hover:text-gray-700 hover:bg-gray-150 rounded-md cursor-pointer h-7 w-7"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => triggerDelete(deal.id)}
                          title="Delete Deal"
                          className="text-red-500 hover:text-red-650 hover:bg-red-50 rounded-md cursor-pointer h-7 w-7"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={9}
                      className="text-center py-12 text-slate-400"
                    >
                      <SlidersHorizontal className="mx-auto h-8 w-8 text-slate-300 mb-2 animate-pulse" />
                      No deals found. Try adjusting your filter parameters.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Table Footer Pagination */}
          <div className="flex flex-col sm:flex-row items-center justify-between border-t border-slate-100 dark:border-slate-800 px-6 py-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 gap-4">
            <div className="flex items-center gap-4 text-sm text-gray-500 font-medium">
              <span>
                Showing {totalRows > 0 ? (currentPage - 1) * rowsPerPage + 1 : 0}-
                {Math.min(currentPage * rowsPerPage, totalRows)} of {totalRows}
              </span>
              <div className="flex items-center gap-2">
                <span>Rows:</span>
                <Select
                  value={String(rowsPerPage)}
                  onValueChange={(val) => {
                    setRowsPerPage(Number(val));
                    setCurrentPage(1);
                  }}
                >
                  <SelectTrigger className="w-20 bg-gray-55/20 dark:bg-slate-900 border-gray-200 dark:border-slate-850 h-8 rounded-md text-xs font-semibold px-2 py-0">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 min-w-20">
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                    <SelectItem value="100">100</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Pagination className="mx-0 w-auto">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    text=""
                    onClick={(e) => {
                      e.preventDefault();
                      if (currentPage > 1) setCurrentPage(currentPage - 1);
                    }}
                    className={
                      currentPage === 1
                        ? "pointer-events-none opacity-40"
                        : "cursor-pointer"
                    }
                  />
                </PaginationItem>

                {Array.from({ length: totalPages }).map((_, index) => {
                  const pageNum = index + 1;
                  const isCurrent = currentPage === pageNum;

                  if (
                    totalPages > 6 &&
                    pageNum !== 1 &&
                    pageNum !== totalPages &&
                    Math.abs(currentPage - pageNum) > 1
                  ) {
                    if (pageNum === 2 && currentPage > 3) {
                      return (
                        <PaginationItem key="ellipsis-start">
                          <PaginationEllipsis />
                        </PaginationItem>
                      );
                    }
                    if (
                      pageNum === totalPages - 1 &&
                      currentPage < totalPages - 2
                    ) {
                      return (
                        <PaginationItem key="ellipsis-end">
                          <PaginationEllipsis />
                        </PaginationItem>
                      );
                    }
                    return null;
                  }

                  return (
                    <PaginationItem key={pageNum}>
                      <PaginationLink
                        href="#"
                        isActive={isCurrent}
                        onClick={(e) => {
                          e.preventDefault();
                          setCurrentPage(pageNum);
                        }}
                        className={
                          isCurrent
                            ? "bg-black text-white hover:bg-black/90 hover:text-white"
                            : "cursor-pointer"
                        }
                        size="icon-sm"
                      >
                        {pageNum}
                      </PaginationLink>
                    </PaginationItem>
                  );
                })}

                <PaginationItem>
                  <PaginationNext
                    href="#"
                    text=""
                    onClick={(e) => {
                      e.preventDefault();
                      if (currentPage < totalPages)
                        setCurrentPage(currentPage + 1);
                    }}
                    className={
                      currentPage === totalPages
                        ? "pointer-events-none opacity-40"
                        : "cursor-pointer"
                    }
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        </div>
      ) : (
        /* KANBAN VIEW */
        <div className="flex flex-row overflow-x-auto gap-4 items-start w-full pb-4 kanban-scrollbar">
          {STAGES.map((stage) => {
            const stageDeals = filteredDeals.filter(
              (deal) => deal.stage.toLowerCase() === stage.toLowerCase()
            );
            const totalAmount = stageDeals.reduce((sum, d) => sum + d.amount, 0);

            return (
              <div
                key={stage}
                onDragOver={(e) => handleDragOver(e, stage)}
                onDragEnter={(e) => handleDragEnter(e, stage)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, stage)}
                className={`w-[330px] shrink-0 border rounded-2xl p-4 flex flex-col gap-3 min-h-[500px] transition-all duration-200 shadow-sm ${
                  draggedOverStage === stage
                    ? "bg-slate-100/80 dark:bg-slate-900/60 border-primary/50 ring-2 ring-primary/10 shadow-md"
                    : "bg-slate-50/70 dark:bg-slate-900/35 border-slate-200/80 dark:border-slate-800/80"
                }`}
              >
                {/* Column Title and Stats */}
                <div className="flex items-center justify-between pb-2 border-b border-slate-200/50 dark:border-slate-800/60">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {stage}
                    </span>
                    <span className="text-[10px] font-semibold bg-slate-200/60 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded-full">
                      {stageDeals.length}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-primary/80 dark:text-primary font-mono">
                    ₹{totalAmount.toLocaleString("en-IN")}
                  </span>
                </div>

                {/* Cards List */}
                <div className="flex flex-col gap-2.5 overflow-y-auto">
                  {stageDeals.length > 0 ? (
                    stageDeals.map((deal) => (
                      <div
                        key={deal.id}
                        draggable={true}
                        onDragStart={(e) => handleDragStart(e, deal.id)}
                        className={`bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 rounded-xl shadow hover:shadow-md transition-all flex flex-col gap-3 group cursor-grab active:cursor-grabbing ${
                          draggedDealId === deal.id
                            ? "opacity-40 border-dashed border-primary/30"
                            : ""
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <button
                            onClick={() => openEditModal(deal)}
                            className="font-bold text-slate-800 dark:text-slate-100 text-left hover:underline break-words"
                          >
                            {deal.title}
                          </button>

                          {/* Quick stage switch */}
                          <div className="opacity-0 group-hover:opacity-100 flex gap-0.5 transition-all">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openEditModal(deal)}
                              className="h-6 w-6 text-slate-500 hover:text-slate-700"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => triggerDelete(deal.id)}
                              className="h-6 w-6 text-red-500 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>

                        {/* Amount */}
                        <div className="text-sm font-bold text-slate-900 dark:text-slate-50 font-mono">
                          {formatINR(deal.amount)}
                        </div>

                        <div className="flex flex-col gap-1 text-[11px] text-slate-500 dark:text-slate-400 mt-1 border-t border-slate-50 dark:border-slate-700/30 pt-2">
                          <div className="flex justify-between">
                            <span>Contact:</span>
                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                              {deal.contact}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Last Updated:</span>
                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                              {deal.lastUpdated}
                            </span>
                          </div>
                        </div>

                        {/* Quick Action bar (previously move stage) */}
                        <div className="flex items-center justify-between border-t border-slate-50 dark:border-slate-700/30 pt-2.5 mt-1">
                          <Badge
                            variant="outline"
                            className="h-4 font-semibold text-[9px] px-1.5 rounded border bg-blue-50 text-blue-700 border-blue-200"
                          >
                            {deal.status}
                          </Badge>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-slate-400 dark:text-slate-600 text-xs border border-dashed border-slate-200 dark:border-slate-850 rounded-xl">
                      No deals here
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Deal Modal Dialog */}
      <Dialog open={isAddEditOpen} onOpenChange={setIsAddEditOpen}>
        <DialogContent className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl sm:max-w-xl w-full shadow-lg">
          <DialogHeader className="mb-4">
            <DialogTitle className="text-xl font-bold text-gray-900 dark:text-slate-50">
              {currentDeal ? "Edit Deal" : "New Deal"}
            </DialogTitle>
            <DialogDescription className="text-gray-500 text-sm">
              {currentDeal
                ? "Modify the deal parameters below. Click save to store updates."
                : "Fill out the deal details to add a new deal to your pipeline."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveDeal} className="flex flex-col gap-4">
            {/* Title Field */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide">
                Deal Title
              </label>
              <Input
                required
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="e.g. Deal 5"
                className="h-9 border-gray-200 dark:border-slate-800 rounded-lg text-sm bg-white dark:bg-slate-900"
              />
            </div>

            {/* Amount Field */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide">
                Amount (INR)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-semibold">
                  ₹
                </span>
                <Input
                  required
                  type="number"
                  min={1}
                  value={formAmount || ""}
                  onChange={(e) => setFormAmount(Number(e.target.value))}
                  placeholder="e.g. 70000"
                  className="pl-7 h-9 border-gray-200 dark:border-slate-800 rounded-lg text-sm bg-white dark:bg-slate-900"
                />
              </div>
            </div>

            {/* Contact Field */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide">
                Contact
              </label>
              <Input
                value={formContact}
                onChange={(e) => setFormContact(e.target.value)}
                placeholder="e.g. Ali Imran"
                className="h-9 border-gray-200 dark:border-slate-800 rounded-lg text-sm bg-white dark:bg-slate-900"
              />
            </div>

            {/* Activity Field */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide">
                Activity
              </label>
              <Input
                value={formActivity}
                onChange={(e) => setFormActivity(e.target.value)}
                placeholder="e.g. Follow up email"
                className="h-9 border-gray-200 dark:border-slate-800 rounded-lg text-sm bg-white dark:bg-slate-900"
              />
            </div>

            {/* Stage Field */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide">
                Stage
              </label>
              <Select
                value={formStage}
                onValueChange={(val: any) => setFormStage(val)}
              >
                <SelectTrigger className="w-full border-gray-200 dark:border-slate-800 !h-9 rounded-lg text-sm bg-white dark:bg-slate-900">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  {STAGES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <DialogFooter className="flex justify-end gap-2 mt-4 border-t border-slate-100 dark:border-slate-800 pt-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddEditOpen(false)}
                className="h-9 rounded-lg px-4 text-xs font-semibold cursor-pointer border-slate-200"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-black hover:bg-zinc-800 text-white dark:bg-slate-55 dark:text-slate-950 dark:hover:bg-slate-100 rounded-lg px-4 h-9 text-xs font-semibold cursor-pointer"
              >
                {currentDeal ? "Save Changes" : "Create Deal"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl max-w-sm w-full shadow-lg">
          <DialogHeader className="mb-2">
            <DialogTitle className="text-lg font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-red-500" />
              Delete Deal?
            </DialogTitle>
            <DialogDescription className="text-slate-500 text-sm">
              Are you sure you want to delete this deal? It will be moved to the trash list, but you can review it later.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex justify-end gap-2 mt-4 border-t border-slate-100 dark:border-slate-800 pt-3">
            <Button
              variant="outline"
              onClick={() => setIsDeleteOpen(false)}
              className="h-8 rounded-lg px-3 text-xs font-semibold cursor-pointer border-slate-200"
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmDelete}
              className="bg-red-500 hover:bg-red-600 text-white rounded-lg px-3 h-8 text-xs font-semibold cursor-pointer"
            >
              Move to Trash
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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