"use client";

import React, { useState, useEffect } from "react";
import { Search, X, Calendar as CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  teamMembers: { id: string; name: string }[];
  onClose: () => void;
}

export function TaskFiltersPresenter({
  filters,
  onFilterChange,
  teamMembers,
  onClose,
}: TaskFiltersPresenterProps) {
  const [tempSearch, setTempSearch] = useState(filters.search);

  useEffect(() => {
    setTempSearch(filters.search);
  }, [filters.search]);

  const handleApplySearch = (e: React.FormEvent) => {
    e.preventDefault();
    onFilterChange({ search: tempSearch });
  };

  const handleDateChange = (key: "dueDateFrom" | "dueDateTo", date: Date | undefined) => {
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
    if (!dateString) return "Pick a date";
    try {
      return format(new Date(dateString), "PPP");
    } catch {
      return "Pick a date";
    }
  };

  return (
    <aside className="w-full md:w-[280px] bg-white border border-[#e2e6f0] p-4 flex flex-col gap-4 shrink-0 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b pb-3 border-slate-100">
        <h3 className="font-bold text-foreground text-sm">Filter Tasks</h3>
        <button
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
          aria-label="Close filters"
        >
          <X size={16} />
        </button>
      </div>

      {/* Search Input */}
      <form onSubmit={handleApplySearch} className="flex flex-col gap-2">
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Search
        </Label>
        <div className="relative flex items-center border border-[#e2e6f0] bg-white rounded-lg px-2.5 h-9 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 transition-all">
          <Search size={14} className="text-[#7a84a0] mr-2" />
          <input
            placeholder="Title, description..."
            value={tempSearch}
            onChange={(e) => setTempSearch(e.target.value)}
            className="bg-transparent outline-none text-sm w-full text-foreground"
          />
        </div>
        <Button
          type="submit"
          variant="secondary"
          size="sm"
          className="w-full h-8 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border-none cursor-pointer rounded-lg transition-colors"
        >
          Apply
        </Button>
      </form>

      {/* Status Filter */}
      <div className="flex flex-col gap-1.5">
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Status
        </Label>
        <Select
          value={filters.status}
          onValueChange={(val) => onFilterChange({ status: val as TaskStatus | "all" })}
        >
          <SelectTrigger className="h-9 border-[#e2e6f0] rounded-lg bg-white text-foreground w-full text-left text-sm">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="Not Started">Not Started</SelectItem>
            <SelectItem value="In Progress">In Progress</SelectItem>
            <SelectItem value="Completed">Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Priority Filter */}
      <div className="flex flex-col gap-1.5">
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Priority
        </Label>
        <Select
          value={filters.priority}
          onValueChange={(val) => onFilterChange({ priority: val as TaskPriority | "all" })}
        >
          <SelectTrigger className="h-9 border-[#e2e6f0] rounded-lg bg-white text-foreground w-full text-left text-sm">
            <SelectValue placeholder="All Priorities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priorities</SelectItem>
            <SelectItem value="High">High</SelectItem>
            <SelectItem value="Normal">Normal</SelectItem>
            <SelectItem value="Low">Low</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Assigned To Filter */}
      <div className="flex flex-col gap-1.5">
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Assigned To
        </Label>
        <Select
          value={filters.assignedTo}
          onValueChange={(val) => onFilterChange({ assignedTo: val })}
        >
          <SelectTrigger className="h-9 border-[#e2e6f0] rounded-lg bg-white text-foreground w-full text-left text-sm">
            <SelectValue placeholder="All assignees" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All assignees</SelectItem>
            {teamMembers.map((member) => (
              <SelectItem key={member.id} value={member.id}>
                {member.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Created By Filter */}
      <div className="flex flex-col gap-1.5">
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Created By
        </Label>
        <Select
          value={filters.createdBy}
          onValueChange={(val) => onFilterChange({ createdBy: val })}
        >
          <SelectTrigger className="h-9 border-[#e2e6f0] rounded-lg bg-white text-foreground w-full text-left text-sm">
            <SelectValue placeholder="All creators" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All creators</SelectItem>
            {teamMembers.map((member) => (
              <SelectItem key={member.id} value={member.id}>
                {member.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Due Date From */}
      <div className="flex flex-col gap-1.5">
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Due Date From
        </Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "h-9 border-[#e2e6f0] rounded-lg bg-white text-left font-normal text-sm w-full flex items-center justify-between px-3 text-slate-700 hover:bg-slate-50 cursor-pointer shadow-none",
                !filters.dueDateFrom && "text-slate-400"
              )}
            >
              <span>{formatDateString(filters.dueDateFrom)}</span>
              <CalendarIcon size={14} className="text-slate-400" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0 bg-white border border-[#e2e6f0]" align="start">
            <Calendar
              mode="single"
              selected={filters.dueDateFrom ? new Date(filters.dueDateFrom) : undefined}
              onSelect={(date) => handleDateChange("dueDateFrom", date)}
              autoFocus
            />
          </PopoverContent>
        </Popover>
      </div>

      {/* Due Date To */}
      <div className="flex flex-col gap-1.5">
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Due Date To
        </Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "h-9 border-[#e2e6f0] rounded-lg bg-white text-left font-normal text-sm w-full flex items-center justify-between px-3 text-slate-700 hover:bg-slate-50 cursor-pointer shadow-none",
                !filters.dueDateTo && "text-slate-400"
              )}
            >
              <span>{formatDateString(filters.dueDateTo)}</span>
              <CalendarIcon size={14} className="text-slate-400" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0 bg-white border border-[#e2e6f0]" align="start">
            <Calendar
              mode="single"
              selected={filters.dueDateTo ? new Date(filters.dueDateTo) : undefined}
              onSelect={(date) => handleDateChange("dueDateTo", date)}
              autoFocus
            />
          </PopoverContent>
        </Popover>
      </div>
    </aside>
  );
}