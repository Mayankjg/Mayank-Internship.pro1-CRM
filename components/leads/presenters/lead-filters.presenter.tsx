"use client";

import { Search, X } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { LEAD_STATUS } from "@/types/lead/lead.constants";

export interface FilterValues {
  source: string[];
  stage: string[];
  priority: string[];
  product: string[];
  assignedTo: string[];
  followUpDate: string | null;
}

type FilterChangeValue = string[] | string | null;

export interface LeadFiltersPresenterProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  filters: FilterValues;
  onFilterChange: (filterKey: keyof FilterValues, value: FilterChangeValue) => void;
  onClearFilters: () => void;
  // Options for dropdowns
  sourceOptions?: string[];
  stageOptions?: string[];
  priorityOptions?: string[];
  productOptions?: { id: string; name: string; price?: string; currency?: string }[];
  assignedToOptions?: { id: string; name: string; role?: string }[];
}

const FOLLOW_UP_OPTIONS = ["Today", "Tomorrow", "This Week", "Next Week", "Overdue"];

export function LeadFiltersPresenter({
  searchValue,
  onSearchChange,
  filters,
  onFilterChange,
  onClearFilters,
  sourceOptions = ["Website", "Facebook", "Referral", "Cold Call"],
  stageOptions = Object.values(LEAD_STATUS),
  priorityOptions = ["Hot", "Warm", "Cold"],
  productOptions = [],
  assignedToOptions = [],
}: LeadFiltersPresenterProps) {
  const activeFilterCount =
    filters.source.length +
    filters.stage.length +
    filters.priority.length +
    filters.product.length +
    filters.assignedTo.length +
    (filters.followUpDate ? 1 : 0);

  const toggleArrayFilter = (key: keyof FilterValues, value: string) => {
    const currentValues = filters[key] as string[];
    // Single select behavior: replace value or clear if clicking the same one
    if (currentValues.includes(value)) {
      onFilterChange(key, []);
    } else {
      onFilterChange(key, [value]);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2 flex-wrap items-center">
        {/* Search */}
        <div className="flex items-center gap-2 border border-[#e2e6f0] bg-white rounded-lg px-3 h-9 flex-1 min-w-[200px]">
          <Search size={16} className="text-[#000000]" />
          <input
            placeholder="Search by name, phone..."
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            className="bg-transparent outline-none text-sm w-full"
          />
        </div>

        {/* Source Filter */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "h-9 px-4 rounded-lg border text-sm transition-all cursor-pointer flex items-center gap-2",
                filters.source.length > 0
                  ? "border-primary bg-primary/5 text-primary font-medium"
                  : "border-[#e2e6f0] bg-white text-[#000000] hover:bg-[#f4f6fb]"
              )}
            >
              Source
              {filters.source.length > 0 && (
                <Badge variant="blue" className="ml-1 h-5 min-w-5 px-1.5">
                  {filters.source.length}
                </Badge>
              )}
              <span className="ml-1">▾</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            <DropdownMenuItem onClick={() => onFilterChange("source", [])}>
              All Sources
            </DropdownMenuItem>
            {sourceOptions.map((option) => (
              <DropdownMenuItem
                key={option}
                onClick={() => toggleArrayFilter("source", option)}
                className="flex items-center justify-between"
              >
                <span>{option}</span>
                {filters.source.includes(option) && (
                  <div className="w-4 h-4 rounded bg-primary flex items-center justify-center">
                    <span className="text-white text-xs">✓</span>
                  </div>
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Stage Filter */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "h-9 px-4 rounded-lg border text-sm transition-all cursor-pointer flex items-center gap-2",
                filters.stage.length > 0
                  ? "border-primary bg-primary/5 text-primary font-medium"
                  : "border-[#e2e6f0] bg-white text-[#000000] hover:bg-[#f4f6fb]"
              )}
            >
              Stage
              {filters.stage.length > 0 && (
                <Badge variant="blue" className="ml-1 h-5 min-w-5 px-1.5">
                  {filters.stage.length}
                </Badge>
              )}
              <span className="ml-1">▾</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            <DropdownMenuItem onClick={() => onFilterChange("stage", [])}>
              All Stages
            </DropdownMenuItem>
            {stageOptions.map((option) => (
              <DropdownMenuItem
                key={option}
                onClick={() => toggleArrayFilter("stage", option)}
                className="flex items-center justify-between"
              >
                <span className="capitalize">{option}</span>
                {filters.stage.includes(option) && (
                  <div className="w-4 h-4 rounded bg-primary flex items-center justify-center">
                    <span className="text-white text-xs">✓</span>
                  </div>
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Priority Filter */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "h-9 px-4 rounded-lg border text-sm transition-all cursor-pointer flex items-center gap-2",
                filters.priority.length > 0
                  ? "border-primary bg-primary/5 text-primary font-medium"
                  : "border-[#e2e6f0] bg-white text-[#000000] hover:bg-[#f4f6fb]"
              )}
            >
              Priority
              {filters.priority.length > 0 && (
                <Badge variant="blue" className="ml-1 h-5 min-w-5 px-1.5">
                  {filters.priority.length}
                </Badge>
              )}
              <span className="ml-1">▾</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            <DropdownMenuItem onClick={() => onFilterChange("priority", [])}>
              All Priorities
            </DropdownMenuItem>
            {priorityOptions.map((option) => (
              <DropdownMenuItem
                key={option}
                onClick={() => toggleArrayFilter("priority", option)}
                className="flex items-center justify-between"
              >
                <span>{option}</span>
                {filters.priority.includes(option) && (
                  <div className="w-4 h-4 rounded bg-primary flex items-center justify-center">
                    <span className="text-white text-xs">✓</span>
                  </div>
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Product Filter */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "h-9 px-4 rounded-lg border text-sm transition-all cursor-pointer flex items-center gap-2",
                filters.product.length > 0
                  ? "border-primary bg-primary/5 text-primary font-medium"
                  : "border-[#e2e6f0] bg-white text-[#000000] hover:bg-[#f4f6fb]"
              )}
            >
              Product
              {filters.product.length > 0 && (
                <Badge variant="blue" className="ml-1 h-5 min-w-5 px-1.5">
                  {filters.product.length}
                </Badge>
              )}
              <span className="ml-1">▾</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            <DropdownMenuItem onClick={() => onFilterChange("product", [])}>
              All Products
            </DropdownMenuItem>
            {productOptions.length > 0 ? (
              productOptions.map((option) => (
                <DropdownMenuItem
                  key={option.id}
                  onClick={() => toggleArrayFilter("product", option.id)}
                  className="flex items-center justify-between"
                >
                  <span>{option.name}</span>
                  {filters.product.includes(option.id) && (
                    <div className="w-4 h-4 rounded bg-primary flex items-center justify-center">
                      <span className="text-white text-xs">✓</span>
                    </div>
                  )}
                </DropdownMenuItem>
              ))
            ) : (
              <div className="px-2 py-3 text-xs text-muted-foreground text-center">
                No products available
              </div>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Assigned To Filter */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "h-9 px-4 rounded-lg border text-sm transition-all cursor-pointer flex items-center gap-2",
                filters.assignedTo.length > 0
                  ? "border-primary bg-primary/5 text-primary font-medium"
                  : "border-[#e2e6f0] bg-white text-[#000000] hover:bg-[#f4f6fb]"
              )}
            >
              Team Member
              {filters.assignedTo.length > 0 && (
                <Badge variant="blue" className="ml-1 h-5 min-w-5 px-1.5">
                  {filters.assignedTo.length}
                </Badge>
              )}
              <span className="ml-1">▾</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuItem onClick={() => onFilterChange("assignedTo", [])}>
              All Team Members
            </DropdownMenuItem>
            {assignedToOptions.map((option) => (
              <DropdownMenuItem
                key={option.id}
                onClick={() => toggleArrayFilter("assignedTo", option.id)}
                className="flex items-center justify-between"
              >
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-sm truncate">{option.name}</span>
                  {option.role && (
                    <span className="text-xs text-muted-foreground truncate capitalize">{option.role}</span>
                  )}
                </div>
                {filters.assignedTo.includes(option.id) && (
                  <div className="w-4 h-4 rounded bg-primary flex items-center justify-center shrink-0 ml-2">
                    <span className="text-white text-xs">✓</span>
                  </div>
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Follow-Up Date Filter */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "h-9 px-4 rounded-lg border text-sm transition-all cursor-pointer flex items-center gap-2",
                filters.followUpDate
                  ? "border-primary bg-primary/5 text-primary font-medium"
                  : "border-[#e2e6f0] bg-white text-[#000000] hover:bg-[#f4f6fb]"
              )}
            >
              Follow-Up Date
              {filters.followUpDate && (
                <Badge variant="blue" className="ml-1 h-5 min-w-5 px-1.5">
                  1
                </Badge>
              )}
              <span className="ml-1">▾</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            <DropdownMenuItem onClick={() => onFilterChange("followUpDate", null)}>
              All Follow-Ups
            </DropdownMenuItem>
            {FOLLOW_UP_OPTIONS.map((option) => (
              <DropdownMenuItem
                key={option}
                onClick={() => onFilterChange("followUpDate", option)}
                className="flex items-center justify-between"
              >
                <span>{option}</span>
                {filters.followUpDate === option && (
                  <div className="w-4 h-4 rounded bg-primary flex items-center justify-center">
                    <span className="text-white text-xs">✓</span>
                  </div>
                )}
              </DropdownMenuItem>
            ))}
            {filters.followUpDate && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => onFilterChange("followUpDate", null)}
                  className="text-red-600"
                >
                  Clear Filter
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Active Filters Display */}
      {activeFilterCount > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-muted-foreground">
            {activeFilterCount} filter{activeFilterCount !== 1 ? "s" : ""} active:
          </span>
          
          {filters.source.map((value) => (
            <Badge
              key={`source-${value}`}
              variant="blue"
              className="cursor-pointer hover:bg-red-100 hover:text-red-700 transition-colors"
              onClick={() => toggleArrayFilter("source", value)}
            >
              {value} <X className="w-3 h-3 ml-1" />
            </Badge>
          ))}
          
          {filters.stage.map((value) => (
            <Badge
              key={`stage-${value}`}
              variant="blue"
              className="cursor-pointer hover:bg-red-100 hover:text-red-700 transition-colors capitalize"
              onClick={() => toggleArrayFilter("stage", value)}
            >
              {value} <X className="w-3 h-3 ml-1" />
            </Badge>
          ))}
          
          {filters.priority.map((value) => (
            <Badge
              key={`priority-${value}`}
              variant="blue"
              className="cursor-pointer hover:bg-red-100 hover:text-red-700 transition-colors"
              onClick={() => toggleArrayFilter("priority", value)}
            >
              {value} <X className="w-3 h-3 ml-1" />
            </Badge>
          ))}
          
          {filters.product.map((value) => {
            const product = productOptions.find((p) => p.id === value);
            return (
              <Badge
                key={`product-${value}`}
                variant="blue"
                className="cursor-pointer hover:bg-red-100 hover:text-red-700 transition-colors"
                onClick={() => toggleArrayFilter("product", value)}
              >
                {product?.name || value} <X className="w-3 h-3 ml-1" />
              </Badge>
            );
          })}
          
          {filters.assignedTo.map((value) => {
            const assignee = value === "unassigned"
              ? { name: "Unassigned" }
              : assignedToOptions.find((a) => a.id === value);
            return (
              <Badge
                key={`assignedTo-${value}`}
                variant="blue"
                className="cursor-pointer hover:bg-red-100 hover:text-red-700 transition-colors"
                onClick={() => toggleArrayFilter("assignedTo", value)}
              >
                {assignee?.name || value} <X className="w-3 h-3 ml-1" />
              </Badge>
            );
          })}
          
          {filters.followUpDate && (
            <Badge
              variant="blue"
              className="cursor-pointer hover:bg-red-100 hover:text-red-700 transition-colors"
              onClick={() => onFilterChange("followUpDate", null)}
            >
              {filters.followUpDate} <X className="w-3 h-3 ml-1" />
            </Badge>
          )}

          <button
            onClick={onClearFilters}
            className="text-xs text-red-600 hover:text-red-700 font-medium ml-2"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}
