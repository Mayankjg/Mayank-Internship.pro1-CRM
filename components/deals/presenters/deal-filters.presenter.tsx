"use client";

import React from "react";
import { ChevronDown, Search } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { TeamMember } from "@/components/leads/presenters/lead-assign-dropdown.presenter";
import { DEAL_STAGE_LABELS, type DealStage } from "@/types";

interface FilterOption {
  id: string;
  name: string;
  meta?: string;
}

interface DealFiltersPresenterProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  stageFilter: string;
  onStageChange: (val: string) => void;
  assignedFilter: string;
  onAssignedChange: (val: string) => void;
  productFilter: string;
  onProductChange: (val: string) => void;
  onClearFilters: () => void;
  stages: readonly DealStage[];
  assignedToOptions: TeamMember[];
  productOptions: FilterOption[];
}

export function DealFiltersPresenter({
  searchQuery,
  onSearchChange,
  stageFilter,
  onStageChange,
  assignedFilter,
  onAssignedChange,
  productFilter,
  onProductChange,
  onClearFilters,
  stages,
  assignedToOptions,
  productOptions,
}: DealFiltersPresenterProps) {
  const selectedStageLabel = stageFilter !== "all"
    ? DEAL_STAGE_LABELS[stageFilter as DealStage]
    : undefined;
  const selectedAssignee = assignedFilter === "unassigned"
    ? { name: "Unassigned" }
    : assignedToOptions.find((member) => member.id === assignedFilter);
  const selectedProduct = productOptions.find((product) => product.id === productFilter);
  const hasActiveFilters =
    stageFilter !== "all" ||
    assignedFilter !== "all" ||
    productFilter !== "all";

  return (
    <div className="flex gap-2 flex-wrap items-center">
      <div className="flex items-center gap-2 border border-[#e2e6f0] bg-white rounded-lg px-3 h-9 flex-1 min-w-55">
        <Search size={16} className="text-[#000000]" />
        <input
          placeholder="Search by title, contact..."
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          className="bg-transparent outline-none text-sm w-full"
        />
      </div>

      <FilterDropdown label="Stage" selectedLabel={selectedStageLabel} isActive={stageFilter !== "all"}>
        <DropdownMenuItem onClick={() => onStageChange("all")}>All Stages</DropdownMenuItem>
        {stages.map((stage) => (
          <DropdownMenuItem key={stage} onClick={() => onStageChange(stage)}>
            {DEAL_STAGE_LABELS[stage]}
          </DropdownMenuItem>
        ))}
      </FilterDropdown>

      <FilterDropdown label="Assigned To" selectedLabel={selectedAssignee?.name} isActive={assignedFilter !== "all"}>
        <DropdownMenuItem onClick={() => onAssignedChange("all")}>All Assignees</DropdownMenuItem>
        <DropdownMenuItem onClick={() => onAssignedChange("unassigned")}>Unassigned</DropdownMenuItem>
        {assignedToOptions.map((member) => (
          <DropdownMenuItem key={member.id} onClick={() => onAssignedChange(member.id)}>
            <span className="flex flex-col">
              <span>{member.name}</span>
              {member.role && <span className="text-xs text-muted-foreground">{member.role}</span>}
            </span>
          </DropdownMenuItem>
        ))}
      </FilterDropdown>

      <FilterDropdown label="Product" selectedLabel={selectedProduct?.name} isActive={productFilter !== "all"}>
        <DropdownMenuItem onClick={() => onProductChange("all")}>All Products</DropdownMenuItem>
        {productOptions.length > 0 ? (
          productOptions.map((product) => (
            <DropdownMenuItem key={product.id} onClick={() => onProductChange(product.id)}>
              <span className="flex flex-col">
                <span>{product.name}</span>
                {product.meta && <span className="text-xs text-muted-foreground">{product.meta}</span>}
              </span>
            </DropdownMenuItem>
          ))
        ) : (
          <div className="px-2 py-3 text-xs text-muted-foreground text-center">
            No products available
          </div>
        )}
      </FilterDropdown>

      {hasActiveFilters && (
        <button
          onClick={onClearFilters}
          className="h-9 px-3 rounded-lg border border-[#e2e6f0] bg-white text-sm text-slate-600 hover:bg-[#f4f6fb] cursor-pointer"
        >
          Clear
        </button>
      )}
    </div>
  );
}

function FilterDropdown({
  label,
  selectedLabel,
  isActive,
  children,
}: {
  label: string;
  selectedLabel?: string;
  isActive: boolean;
  children: React.ReactNode;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className={cn(
            "h-9 px-4 rounded-lg border text-sm transition-all cursor-pointer flex items-center gap-2",
            isActive
              ? "border-primary bg-primary/5 text-primary font-medium"
              : "border-[#e2e6f0] bg-white text-[#000000] hover:bg-[#f4f6fb]",
          )}
        >
          <span className="max-w-32 truncate">{selectedLabel ?? label}</span>
          {isActive && (
            <Badge variant="blue" className="ml-1 h-5 min-w-5 px-1.5">1</Badge>
          )}
          <ChevronDown size={14} className="ml-1" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
