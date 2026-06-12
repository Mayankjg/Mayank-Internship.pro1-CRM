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

export interface ReminderFilterValues {
  assignedTo: string[]; // member UUIDs
  createdBy: string[];  // member UUIDs
  leadId: string[];     // lead UUIDs
  timing: string | null; // "today" | "tomorrow" | "this-week" | "next-week" | null
}

export interface ReminderFiltersPresenterProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  filters: ReminderFilterValues;
  onFilterChange: (filterKey: keyof ReminderFilterValues, value: any) => void;
  onClearFilters: () => void;
  members: { id: string; name: string; role?: string }[];
  leads: { id: string; title: string }[];
}

const TIMING_OPTIONS = ["Today", "Tomorrow", "This Week", "Next Week"];

export function ReminderFiltersPresenter({
  searchValue,
  onSearchChange,
  filters,
  onFilterChange,
  onClearFilters,
  members = [],
  leads = [],
}: ReminderFiltersPresenterProps) {
  const activeFilterCount =
    filters.assignedTo.length +
    filters.createdBy.length +
    filters.leadId.length +
    (filters.timing ? 1 : 0);

  const toggleArrayFilter = (key: keyof ReminderFilterValues, value: string) => {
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
            placeholder="Search by title or lead..."
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            className="bg-transparent outline-none text-sm w-full"
          />
        </div>

        {/* Lead Filter */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "h-9 px-4 rounded-lg border text-sm transition-all cursor-pointer flex items-center gap-2",
                filters.leadId.length > 0
                  ? "border-primary bg-primary/5 text-primary font-medium"
                  : "border-[#e2e6f0] bg-white text-[#000000] hover:bg-[#f4f6fb]"
              )}
            >
              Lead
              {filters.leadId.length > 0 && (
                <Badge variant="blue" className="ml-1 h-5 min-w-5 px-1.5">
                  {filters.leadId.length}
                </Badge>
              )}
              <span className="ml-1">▾</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48 max-h-[300px] overflow-y-auto">
            {leads.length > 0 ? (
              leads.map((lead) => (
                <DropdownMenuItem
                  key={lead.id}
                  onClick={() => toggleArrayFilter("leadId", lead.id)}
                  className="flex items-center justify-between"
                >
                  <span>{lead.title}</span>
                  {filters.leadId.includes(lead.id) && (
                    <div className="w-4 h-4 rounded bg-primary flex items-center justify-center">
                      <span className="text-white text-xs">✓</span>
                    </div>
                  )}
                </DropdownMenuItem>
              ))
            ) : (
              <div className="px-2 py-3 text-xs text-muted-foreground text-center">
                No leads available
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
            {members.map((member) => (
              <DropdownMenuItem
                key={member.id}
                onClick={() => toggleArrayFilter("assignedTo", member.id)}
                className="flex items-center justify-between"
              >
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-sm truncate">{member.name}</span>
                  {member.role && (
                    <span className="text-xs text-muted-foreground truncate capitalize">{member.role}</span>
                  )}
                </div>
                {filters.assignedTo.includes(member.id) && (
                  <div className="w-4 h-4 rounded bg-primary flex items-center justify-center shrink-0 ml-2">
                    <span className="text-white text-xs">✓</span>
                  </div>
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Created By Filter */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "h-9 px-4 rounded-lg border text-sm transition-all cursor-pointer flex items-center gap-2",
                filters.createdBy.length > 0
                  ? "border-primary bg-primary/5 text-primary font-medium"
                  : "border-[#e2e6f0] bg-white text-[#000000] hover:bg-[#f4f6fb]"
              )}
            >
              Created By
              {filters.createdBy.length > 0 && (
                <Badge variant="blue" className="ml-1 h-5 min-w-5 px-1.5">
                  {filters.createdBy.length}
                </Badge>
              )}
              <span className="ml-1">▾</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            {members.map((member) => (
              <DropdownMenuItem
                key={member.id}
                onClick={() => toggleArrayFilter("createdBy", member.id)}
                className="flex items-center justify-between"
              >
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-sm truncate">{member.name}</span>
                  {member.role && (
                    <span className="text-xs text-muted-foreground truncate capitalize">{member.role}</span>
                  )}
                </div>
                {filters.createdBy.includes(member.id) && (
                  <div className="w-4 h-4 rounded bg-primary flex items-center justify-center shrink-0 ml-2">
                    <span className="text-white text-xs">✓</span>
                  </div>
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Timing Filter */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "h-9 px-4 rounded-lg border text-sm transition-all cursor-pointer flex items-center gap-2",
                filters.timing
                  ? "border-primary bg-primary/5 text-primary font-medium"
                  : "border-[#e2e6f0] bg-white text-[#000000] hover:bg-[#f4f6fb]"
              )}
            >
              When
              {filters.timing && (
                <Badge variant="blue" className="ml-1 h-5 min-w-5 px-1.5">
                  1
                </Badge>
              )}
              <span className="ml-1">▾</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            {TIMING_OPTIONS.map((option) => {
              const value = option.toLowerCase().replace(/\s+/g, "-");
              return (
                <DropdownMenuItem
                  key={option}
                  onClick={() => onFilterChange("timing", value)}
                  className="flex items-center justify-between"
                >
                  <span>{option}</span>
                  {filters.timing === value && (
                    <div className="w-4 h-4 rounded bg-primary flex items-center justify-center">
                      <span className="text-white text-xs">✓</span>
                    </div>
                  )}
                </DropdownMenuItem>
              );
            })}
            {filters.timing && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => onFilterChange("timing", null)}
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
          
          {filters.leadId.map((value) => {
            const lead = leads.find((l) => l.id === value);
            return (
              <Badge
                key={`lead-${value}`}
                variant="blue"
                className="cursor-pointer hover:bg-red-100 hover:text-red-700 transition-colors"
                onClick={() => toggleArrayFilter("leadId", value)}
              >
                {lead?.title || value} <X className="w-3 h-3 ml-1" />
              </Badge>
            );
          })}
          
          {filters.assignedTo.map((value) => {
            const member = members.find((m) => m.id === value);
            return (
              <Badge
                key={`assignedTo-${value}`}
                variant="blue"
                className="cursor-pointer hover:bg-red-100 hover:text-red-700 transition-colors"
                onClick={() => toggleArrayFilter("assignedTo", value)}
              >
                {member?.name || value} <X className="w-3 h-3 ml-1" />
              </Badge>
            );
          })}
          
          {filters.createdBy.map((value) => {
            const member = members.find((m) => m.id === value);
            return (
              <Badge
                key={`createdBy-${value}`}
                variant="blue"
                className="cursor-pointer hover:bg-red-100 hover:text-red-700 transition-colors"
                onClick={() => toggleArrayFilter("createdBy", value)}
              >
                Created by: {member?.name || value} <X className="w-3 h-3 ml-1" />
              </Badge>
            );
          })}
          
          {filters.timing && (
            <Badge
              variant="blue"
              className="cursor-pointer hover:bg-red-100 hover:text-red-700 transition-colors capitalize"
              onClick={() => onFilterChange("timing", null)}
            >
              {filters.timing.replace("-", " ")} <X className="w-3 h-3 ml-1" />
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
