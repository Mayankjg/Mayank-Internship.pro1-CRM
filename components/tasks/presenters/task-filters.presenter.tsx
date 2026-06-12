"use client";

import React, { useState, useEffect } from "react";
import { Search, X, Calendar as CalendarIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import type { TaskPriority, TaskStatus } from "@/types/task";

export interface TaskFilterValues {
  search: string;
  status: TaskStatus | "all";
  priority: TaskPriority | "all";
  assignedTo: string | "all";
  createdBy: string | "all";
  dueDateFrom: string; // YYYY-MM-DD
  dueDateTo: string; // YYYY-MM-DD
}

export interface TaskFiltersPresenterProps {
  filters: TaskFilterValues;
  onFilterChange: (newFilters: Partial<TaskFilterValues>) => void;
  teamMembers: { id: string; name: string; role?: string }[];
  onClearFilters: () => void;
}

export function TaskFiltersPresenter({
  filters,
  onFilterChange,
  teamMembers,
  onClearFilters,
}: TaskFiltersPresenterProps) {
  const [tempSearch, setTempSearch] = useState(filters.search);

  const assignedColors = [
    "bg-[#f87171]", // Soft red
    "bg-[#60a5fa]", // Soft blue
    "bg-[#a78bfa]", // Soft purple
    "bg-[#4ade80]", // Soft green
    "bg-[#fb923c]", // Soft orange
    "bg-[#64748b]", // Soft gray
  ];

  const getInitials = (name?: string): string => {
    if (!name) return "";
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0] ? parts[0][0].toUpperCase() : "";
  };

  useEffect(() => {
    setTempSearch(filters.search);
  }, [filters.search]);

  const activeFilterCount =
    (filters.status !== "all" ? 1 : 0) +
    (filters.priority !== "all" ? 1 : 0) +
    (filters.assignedTo !== "all" ? 1 : 0) +
    (filters.createdBy !== "all" ? 1 : 0) +
    (filters.dueDateFrom ? 1 : 0) +
    (filters.dueDateTo ? 1 : 0);

  const getAssigneeName = (id: string) => {
    if (id === "myself") return "Myself";
    if (id === "unassigned") return "Unassigned";
    const member = teamMembers.find((m) => m.id === id);
    return member ? member.name : id;
  };

  const getCreatorName = (id: string) => {
    if (id === "myself") return "Myself";
    const member = teamMembers.find((m) => m.id === id);
    return member ? member.name : id;
  };

  const handleDateChange = (
    key: "dueDateFrom" | "dueDateTo",
    date: Date | undefined
  ) => {
    if (date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      onFilterChange({ [key]: `${year}-${month}-${day}` });
    } else {
      onFilterChange({ [key]: "" });
    }
  };

  const formatDateString = (dateString: string) => {
    if (!dateString) return "";
    try {
      return format(new Date(dateString), "dd/MM/yyyy");
    } catch {
      return dateString;
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2 flex-wrap items-center">
        {/* Search */}
        <div className="flex items-center gap-2 border border-[#e2e6f0] bg-white rounded-lg px-3 h-9 w-[280px]">
          <Search size={16} className="text-[#7a84a0]" />
          <input
            placeholder="Search by title, description..."
            value={tempSearch}
            onChange={(e) => {
              setTempSearch(e.target.value);
              onFilterChange({ search: e.target.value });
            }}
            className="bg-transparent outline-none text-sm w-full text-slate-800 placeholder:text-slate-400"
          />
          {tempSearch && (
            <button
              onClick={() => {
                setTempSearch("");
                onFilterChange({ search: "" });
              }}
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Status Filter */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "h-9 px-4 rounded-lg border text-sm transition-all cursor-pointer flex items-center gap-2 bg-white font-medium whitespace-nowrap",
                filters.status !== "all"
                  ? "border-primary bg-primary/5 text-primary"
                  : "border-[#e2e6f0] text-slate-700 hover:bg-[#f4f6fb]"
              )}
            >
              <span>Status</span>
              <span className="text-[10px]">▼</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="w-48 bg-white border border-slate-200 shadow-md rounded-lg p-1 z-50"
          >
            <DropdownMenuItem
              onClick={() => onFilterChange({ status: "all" })}
              className="flex items-center justify-between cursor-pointer text-slate-700 hover:bg-slate-50"
            >
              <span>All Statuses</span>
              {filters.status === "all" && (
                <span className="text-primary text-xs">✓</span>
              )}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onFilterChange({ status: "pending" })}
              className="flex items-center justify-between cursor-pointer text-slate-700 hover:bg-slate-50"
            >
              <span>Pending</span>
              {filters.status === "pending" && (
                <span className="text-primary text-xs">✓</span>
              )}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onFilterChange({ status: "completed" })}
              className="flex items-center justify-between cursor-pointer text-slate-700 hover:bg-slate-50"
            >
              <span>Completed</span>
              {filters.status === "completed" && (
                <span className="text-primary text-xs">✓</span>
              )}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Priority Filter */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "h-9 px-4 rounded-lg border text-sm transition-all cursor-pointer flex items-center gap-2 bg-white font-medium whitespace-nowrap",
                filters.priority !== "all"
                  ? "border-primary bg-primary/5 text-primary"
                  : "border-[#e2e6f0] text-slate-700 hover:bg-[#f4f6fb]"
              )}
            >
              <span>Priority</span>
              <span className="text-[10px]">▼</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="w-48 bg-white border border-slate-200 shadow-md rounded-lg p-1 z-50"
          >
            <DropdownMenuItem
              onClick={() => onFilterChange({ priority: "all" })}
              className="flex items-center justify-between cursor-pointer text-slate-700 hover:bg-slate-50"
            >
              <span>All Priorities</span>
              {filters.priority === "all" && (
                <span className="text-primary text-xs">✓</span>
              )}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onFilterChange({ priority: "high" })}
              className="flex items-center justify-between cursor-pointer text-slate-700 hover:bg-slate-50"
            >
              <span>High</span>
              {filters.priority === "high" && (
                <span className="text-primary text-xs">✓</span>
              )}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onFilterChange({ priority: "medium" })}
              className="flex items-center justify-between cursor-pointer text-slate-700 hover:bg-slate-50"
            >
              <span>Medium</span>
              {filters.priority === "medium" && (
                <span className="text-primary text-xs">✓</span>
              )}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onFilterChange({ priority: "low" })}
              className="flex items-center justify-between cursor-pointer text-slate-700 hover:bg-slate-50"
            >
              <span>Low</span>
              {filters.priority === "low" && (
                <span className="text-primary text-xs">✓</span>
              )}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Assigned To Filter */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "h-9 px-4 rounded-lg border text-sm transition-all cursor-pointer flex items-center gap-2 bg-white font-medium whitespace-nowrap",
                filters.assignedTo !== "all"
                  ? "border-primary bg-primary/5 text-primary"
                  : "border-[#e2e6f0] text-slate-700 hover:bg-[#f4f6fb]"
              )}
            >
              <span>Team Member</span>
              <span className="text-[10px]">▼</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="w-52 bg-white border border-slate-200 shadow-md rounded-lg p-1 z-50 max-h-60 overflow-y-auto"
          >
            <DropdownMenuItem
              onClick={() => onFilterChange({ assignedTo: "all" })}
              className="flex items-center justify-between cursor-pointer text-slate-700 hover:bg-slate-50"
            >
              <span>All Assignees</span>
              {filters.assignedTo === "all" && (
                <span className="text-primary text-xs">✓</span>
              )}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onFilterChange({ assignedTo: "unassigned" })}
              className="flex items-center justify-between cursor-pointer text-slate-700 hover:bg-slate-50"
            >
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-500 text-[10px] font-bold flex items-center justify-center">
                  —
                </div>
                <span>Unassigned</span>
              </div>
              {filters.assignedTo === "unassigned" && (
                <span className="text-primary text-xs">✓</span>
              )}
            </DropdownMenuItem>
            {teamMembers.length > 0 && (
              <DropdownMenuSeparator className="bg-slate-100 my-1 h-px" />
            )}
            {teamMembers.map((member, mIndex) => {
              const memberInitials = getInitials(member.name);
              const memberAvatarColor =
                assignedColors[mIndex % assignedColors.length];
              return (
                <DropdownMenuItem
                  key={member.id}
                  onClick={() => onFilterChange({ assignedTo: member.id })}
                  className="flex items-center justify-between cursor-pointer text-slate-700 hover:bg-slate-50"
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <div
                      className={`w-6 h-6 rounded-full ${memberAvatarColor} text-white text-[10px] font-bold flex items-center justify-center shrink-0`}
                    >
                      {memberInitials}
                    </div>
                    <div className="flex flex-col min-w-0 flex-1">
                      <span className="text-sm truncate">{member.name}</span>
                      {member.role && (
                        <span className="text-xs text-muted-foreground truncate capitalize">{member.role}</span>
                      )}
                    </div>
                  </div>
                  {filters.assignedTo === member.id && (
                    <span className="text-primary text-xs shrink-0 ml-2">✓</span>
                  )}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Created By Filter */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "h-9 px-4 rounded-lg border text-sm transition-all cursor-pointer flex items-center gap-2 bg-white font-medium whitespace-nowrap",
                filters.createdBy !== "all"
                  ? "border-primary bg-primary/5 text-primary"
                  : "border-[#e2e6f0] text-slate-700 hover:bg-[#f4f6fb]"
              )}
            >
              <span>Created By</span>
              <span className="text-[10px]">▼</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="w-52 bg-white border border-slate-200 shadow-md rounded-lg p-1 z-50 max-h-60 overflow-y-auto"
          >
            <DropdownMenuItem
              onClick={() => onFilterChange({ createdBy: "all" })}
              className="flex items-center justify-between cursor-pointer text-slate-700 hover:bg-slate-50"
            >
              <span>All Creators</span>
              {filters.createdBy === "all" && (
                <span className="text-primary text-xs">✓</span>
              )}
            </DropdownMenuItem>
            {teamMembers.length > 0 && (
              <DropdownMenuSeparator className="bg-slate-100 my-1 h-px" />
            )}
            {teamMembers.map((member, mIndex) => {
              const memberInitials = getInitials(member.name);
              const memberAvatarColor =
                assignedColors[mIndex % assignedColors.length];
              return (
                <DropdownMenuItem
                  key={member.id}
                  onClick={() => onFilterChange({ createdBy: member.id })}
                  className="flex items-center justify-between cursor-pointer text-slate-700 hover:bg-slate-50"
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <div
                      className={`w-6 h-6 rounded-full ${memberAvatarColor} text-white text-[10px] font-bold flex items-center justify-center shrink-0`}
                    >
                      {memberInitials}
                    </div>
                    <div className="flex flex-col min-w-0 flex-1">
                      <span className="text-sm truncate">{member.name}</span>
                      {member.role && (
                        <span className="text-xs text-muted-foreground truncate capitalize">{member.role}</span>
                      )}
                    </div>
                  </div>
                  {filters.createdBy === member.id && (
                    <span className="text-primary text-xs shrink-0 ml-2">✓</span>
                  )}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Due Date From Filter */}
        <Popover>
          <PopoverTrigger asChild>
            <button
              className={cn(
                "h-9 px-4 rounded-lg border text-sm transition-all cursor-pointer flex items-center gap-2 bg-white font-medium whitespace-nowrap",
                filters.dueDateFrom
                  ? "border-primary bg-primary/5 text-primary"
                  : "border-[#e2e6f0] text-slate-700 hover:bg-[#f4f6fb]"
              )}
            >
              <span>Due From</span>
              <CalendarIcon size={14} className="text-slate-400" />
            </button>
          </PopoverTrigger>
          <PopoverContent
            className="w-auto p-0 bg-white border border-[#e2e6f0] z-50 shadow-md rounded-lg"
            align="start"
          >
            <Calendar
              mode="single"
              selected={
                filters.dueDateFrom ? new Date(filters.dueDateFrom) : undefined
              }
              onSelect={(date) => handleDateChange("dueDateFrom", date)}
              autoFocus
            />
          </PopoverContent>
        </Popover>

        {/* Due Date To Filter */}
        <Popover>
          <PopoverTrigger asChild>
            <button
              className={cn(
                "h-9 px-4 rounded-lg border text-sm transition-all cursor-pointer flex items-center gap-2 bg-white font-medium whitespace-nowrap",
                filters.dueDateTo
                  ? "border-primary bg-primary/5 text-primary"
                  : "border-[#e2e6f0] text-slate-700 hover:bg-[#f4f6fb]"
              )}
            >
              <span>Due To</span>
              <CalendarIcon size={14} className="text-slate-400" />
            </button>
          </PopoverTrigger>
          <PopoverContent
            className="w-auto p-0 bg-white border border-[#e2e6f0] z-50 shadow-md rounded-lg"
            align="start"
          >
            <Calendar
              mode="single"
              selected={
                filters.dueDateTo ? new Date(filters.dueDateTo) : undefined
              }
              onSelect={(date) => handleDateChange("dueDateTo", date)}
              autoFocus
            />
          </PopoverContent>
        </Popover>
      </div>

      {/* Active Badges Display */}
      {activeFilterCount > 0 && (
        <div className="flex items-center gap-2 flex-wrap mt-1">
          <span className="text-xs text-slate-500 font-medium">
            {activeFilterCount} active filter
            {activeFilterCount !== 1 ? "s" : ""}:
          </span>

          {filters.status !== "all" && (
            <Badge
              variant="blue"
              className="cursor-pointer hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors"
              onClick={() => onFilterChange({ status: "all" })}
            >
              Status: {filters.status}{" "}
              <X className="w-3 h-3 ml-1 shrink-0" />
            </Badge>
          )}

          {filters.priority !== "all" && (
            <Badge
              variant="blue"
              className="cursor-pointer hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors"
              onClick={() => onFilterChange({ priority: "all" })}
            >
              Priority: {filters.priority}{" "}
              <X className="w-3 h-3 ml-1 shrink-0" />
            </Badge>
          )}

          {filters.assignedTo !== "all" && (
            <Badge
              variant="blue"
              className="cursor-pointer hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors"
              onClick={() => onFilterChange({ assignedTo: "all" })}
            >
              Assigned: {getAssigneeName(filters.assignedTo)}{" "}
              <X className="w-3 h-3 ml-1 shrink-0" />
            </Badge>
          )}

          {filters.createdBy !== "all" && (
            <Badge
              variant="blue"
              className="cursor-pointer hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors"
              onClick={() => onFilterChange({ createdBy: "all" })}
            >
              Creator: {getCreatorName(filters.createdBy)}{" "}
              <X className="w-3 h-3 ml-1 shrink-0" />
            </Badge>
          )}

          {filters.dueDateFrom && (
            <Badge
              variant="blue"
              className="cursor-pointer hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors"
              onClick={() => onFilterChange({ dueDateFrom: "" })}
            >
              From: {formatDateString(filters.dueDateFrom)}{" "}
              <X className="w-3 h-3 ml-1 shrink-0" />
            </Badge>
          )}

          {filters.dueDateTo && (
            <Badge
              variant="blue"
              className="cursor-pointer hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors"
              onClick={() => onFilterChange({ dueDateTo: "" })}
            >
              To: {formatDateString(filters.dueDateTo)}{" "}
              <X className="w-3 h-3 ml-1 shrink-0" />
            </Badge>
          )}

          <button
            onClick={onClearFilters}
            className="text-xs text-red-600 hover:text-red-700 font-semibold ml-2 cursor-pointer transition-colors"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}
