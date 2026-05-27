"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

export interface ContactFiltersPresenterProps {
  searchQuery: string;
  stageFilter: string;
  sortField: string;
  sortOrder: string;
  activeOnly: boolean;
  onSearchChange: (value: string) => void;
  onStageFilterChange: (value: string) => void;
  onSortFieldChange: (value: string) => void;
  onSortOrderChange: (value: string) => void;
  onActiveToggle: (checked: boolean) => void;
}

export function ContactFiltersPresenter({
  searchQuery,
  stageFilter,
  sortField,
  sortOrder,
  activeOnly,
  onSearchChange,
  onStageFilterChange,
  onSortFieldChange,
  onSortOrderChange,
  onActiveToggle,
}: ContactFiltersPresenterProps) {
  return (
    <div className="bg-white border border-[#e2e6f0] rounded-2xl p-5 shadow-sm flex flex-col gap-4">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* SEARCH block */}
        <div className="lg:col-span-2 flex flex-col gap-2">
          <span className="text-2xs font-bold text-label tracking-wider uppercase">SEARCH</span>
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by name, email, or phone"
              className="pl-9 h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
            />
          </div>
        </div>

        {/* STAGE block */}
        <div className="flex flex-col gap-2">
          <span className="text-2xs font-bold text-label tracking-wider uppercase">STAGE</span>
          <Select value={stageFilter} onValueChange={onStageFilterChange}>
            <SelectTrigger className="w-full border-[#e2e6f0] !h-9 rounded-lg text-sm">
              <SelectValue placeholder="Select Stage" />
            </SelectTrigger>
            <SelectContent className="bg-white border border-[#e2e6f0]">
              <SelectItem value="all">All Stages</SelectItem>
              <SelectItem value="lead">Lead</SelectItem>
              <SelectItem value="customer">Customer</SelectItem>
              <SelectItem value="prospect">Prospect</SelectItem>
              <SelectItem value="deal">Deal</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* SORT block */}
        <div className="flex flex-col gap-2">
          <span className="text-2xs font-bold text-label tracking-wider uppercase">SORT</span>
          <div className="flex gap-2">
            <Select value={sortField} onValueChange={onSortFieldChange}>
              <SelectTrigger className="flex-1 border-[#e2e6f0] !h-9 rounded-lg text-sm">
                <SelectValue placeholder="Sort Field" />
              </SelectTrigger>
              <SelectContent className="bg-white border border-[#e2e6f0]">
                <SelectItem value="createdAt">Created</SelectItem>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="email">Email</SelectItem>
                <SelectItem value="phone">Phone</SelectItem>
                <SelectItem value="leads">Leads</SelectItem>
                <SelectItem value="deals">Deals</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sortOrder} onValueChange={onSortOrderChange}>
              <SelectTrigger className="w-20 border-[#e2e6f0] !h-9 rounded-lg text-sm">
                <SelectValue placeholder="Order" />
              </SelectTrigger>
              <SelectContent className="bg-white border border-[#e2e6f0] min-w-20">
                <SelectItem value="asc">Asc</SelectItem>
                <SelectItem value="desc">Desc</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Active Toggle block */}
      <div className="flex items-center gap-3 pt-1">
        <Switch
          id="active-toggle"
          checked={activeOnly}
          onCheckedChange={onActiveToggle}
          className="cursor-pointer"
        />
        <label htmlFor="active-toggle" className="text-sm font-medium text-muted-foreground cursor-pointer">
          Active
        </label>
      </div>
    </div>
  );
}
