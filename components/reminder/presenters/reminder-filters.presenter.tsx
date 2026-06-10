"use client";

import { X, SlidersHorizontal } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export type ReminderTimingFilter = "all" | "today" | "tomorrow" | "this-week" | "next-week";

export interface ReminderFilterValues {
  status:          "all" | "pending" | "completed";
  assignedTo:      string; // member UUID or "all"
  createdBy:       string; // member UUID or "all"
  leadId:          string; // lead UUID or "all"
  timing:          ReminderTimingFilter;
  showOverdueOnly: boolean;
}

export const DEFAULT_REMINDER_FILTERS: ReminderFilterValues = {
  status:          "all",
  assignedTo:      "all",
  createdBy:       "all",
  leadId:          "all",
  timing:          "all",
  showOverdueOnly: false,
};

export interface ReminderMember {
  id:   string;
  name: string;
}

export interface ReminderLead {
  id:    string;
  title: string;
}

export interface ReminderFiltersPresenterProps {
  filters:        ReminderFilterValues;
  members:        ReminderMember[];
  leads:          ReminderLead[];
  onFilterChange: (filters: Partial<ReminderFilterValues>) => void;
  onClearFilters: () => void;
}

export function ReminderFiltersPresenter({
  filters,
  members,
  leads,
  onFilterChange,
  onClearFilters,
}: ReminderFiltersPresenterProps) {
  const activeCount = [
    filters.status          !== "all",
    filters.assignedTo      !== "all",
    filters.createdBy       !== "all",
    filters.leadId          !== "all",
    filters.timing          !== "all",
    filters.showOverdueOnly,
  ].filter(Boolean).length;

  return (
    <div className="bg-white border border-[#e2e6f0] rounded-lg p-4 flex flex-col gap-3">

      {/* Filter row */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Header label */}
        <div className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground shrink-0">
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {activeCount > 0 && (
            <Badge variant="blue" className="ml-1 h-5 px-1.5 text-xs">
              {activeCount}
            </Badge>
          )}
        </div>

        {/* Status */}
        <Select
          value={filters.status}
          onValueChange={(v) => onFilterChange({ status: v as ReminderFilterValues["status"] })}
        >
          <SelectTrigger
            className={`h-9 w-[150px] text-sm ${filters.status !== "all" ? "border-primary text-primary" : ""}`}
          >
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>

        {/* Lead */}
        <Select
          value={filters.leadId}
          onValueChange={(v) => onFilterChange({ leadId: v })}
        >
          <SelectTrigger
            className={`h-9 w-[175px] text-sm ${filters.leadId !== "all" ? "border-primary text-primary" : ""}`}
          >
            <SelectValue placeholder="All Leads" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Leads</SelectItem>
            {leads.map((l) => (
              <SelectItem key={l.id} value={l.id}>
                {l.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Assigned To */}
        <Select
          value={filters.assignedTo}
          onValueChange={(v) => onFilterChange({ assignedTo: v })}
        >
          <SelectTrigger
            className={`h-9 w-[150px] text-sm ${filters.assignedTo !== "all" ? "border-primary text-primary" : ""}`}
          >
            <SelectValue placeholder="All Assignees" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Assignees</SelectItem>
            {members.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                {m.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Created By */}
        <Select
          value={filters.createdBy}
          onValueChange={(v) => onFilterChange({ createdBy: v })}
        >
          <SelectTrigger
            className={`h-9 w-[150px] text-sm ${filters.createdBy !== "all" ? "border-primary text-primary" : ""}`}
          >
            <SelectValue placeholder="All Creators" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Creators</SelectItem>
            {members.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                {m.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Timing */}
        <Select
          value={filters.timing}
          onValueChange={(v) => onFilterChange({ timing: v as ReminderTimingFilter })}
        >
          <SelectTrigger
            className={`h-9 w-[140px] text-sm ${filters.timing !== "all" ? "border-primary text-primary" : ""}`}
          >
            <SelectValue placeholder="Any Time" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any Time</SelectItem>
            <SelectItem value="today">Today</SelectItem>
            <SelectItem value="tomorrow">Tomorrow</SelectItem>
            <SelectItem value="this-week">This Week</SelectItem>
            <SelectItem value="next-week">Next Week</SelectItem>
          </SelectContent>
        </Select>

        {/* Overdue Toggle */}
        <div className="flex items-center gap-2 border border-slate-200 dark:border-slate-800 rounded-md px-3 h-9 bg-slate-50 dark:bg-slate-900">
          <Switch
            id="overdue-toggle"
            checked={filters.showOverdueOnly}
            onCheckedChange={(c) => onFilterChange({ showOverdueOnly: c })}
            className="data-[state=checked]:bg-red-500"
          />
          <Label htmlFor="overdue-toggle" className="text-sm font-medium cursor-pointer">
            Overdue Only
          </Label>
        </div>

        {/* Clear */}
        {activeCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            className="h-9 text-muted-foreground hover:text-foreground gap-1"
          >
            <X className="h-3.5 w-3.5" />
            Clear
          </Button>
        )}
      </div>

      {/* Active filter chips */}
      {activeCount > 0 && (
        <div className="flex flex-wrap gap-2">
          {filters.status !== "all" && (
            <Badge
              variant="blue"
              className="cursor-pointer gap-1 pr-1.5"
              onClick={() => onFilterChange({ status: "all" })}
            >
              Status: {filters.status}
              <X className="h-3 w-3" />
            </Badge>
          )}
          {filters.assignedTo !== "all" && (
            <Badge
              variant="blue"
              className="cursor-pointer gap-1 pr-1.5"
              onClick={() => onFilterChange({ assignedTo: "all" })}
            >
              Assignee: {members.find((m) => m.id === filters.assignedTo)?.name ?? filters.assignedTo}
              <X className="h-3 w-3" />
            </Badge>
          )}
          {filters.leadId !== "all" && (
            <Badge
              variant="blue"
              className="cursor-pointer gap-1 pr-1.5"
              onClick={() => onFilterChange({ leadId: "all" })}
            >
              Lead: {leads.find((l) => l.id === filters.leadId)?.title ?? filters.leadId}
              <X className="h-3 w-3" />
            </Badge>
          )}
          {filters.createdBy !== "all" && (
            <Badge
              variant="blue"
              className="cursor-pointer gap-1 pr-1.5"
              onClick={() => onFilterChange({ createdBy: "all" })}
            >
              Created By: {members.find((m) => m.id === filters.createdBy)?.name ?? filters.createdBy}
              <X className="h-3 w-3" />
            </Badge>
          )}
          {filters.timing !== "all" && (
            <Badge
              variant="blue"
              className="cursor-pointer gap-1 pr-1.5 capitalize"
              onClick={() => onFilterChange({ timing: "all" })}
            >
              Timing: {filters.timing.replace("-", " ")}
              <X className="h-3 w-3" />
            </Badge>
          )}
          {filters.showOverdueOnly && (
            <Badge
              variant="destructive"
              className="cursor-pointer gap-1 pr-1.5"
              onClick={() => onFilterChange({ showOverdueOnly: false })}
            >
              Overdue Only
              <X className="h-3 w-3" />
            </Badge>
          )}
        </div>
      )}
    </div>
  );
}
