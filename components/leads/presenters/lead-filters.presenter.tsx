"use client";

import { Search } from "lucide-react";

const FILTERS = [
  "Lead Type",
  "Source",
  "Stage",
  "Priority",
  "Product",
  "Assigned To",
  "Follow-Up Date",
];

export interface LeadFiltersPresenterProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  onFilterClick?: (filter: string) => void;
}

export function LeadFiltersPresenter({
  searchValue,
  onSearchChange,
  onFilterClick,
}: LeadFiltersPresenterProps) {
  return (
    <div className="flex gap-2 flex-wrap">
      {/* Search */}
      <div className="flex items-center gap-2 border border-[#e2e6f0] bg-white rounded-lg px-3 h-10 flex-1">
        <Search size={16} className="text-[#7a84a0]" />
        <input
          placeholder="Search by name, phone..."
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          className="bg-transparent outline-none text-sm w-full"
        />
      </div>

      {/* Filter Buttons */}
      {FILTERS.map((label) => (
        <button
          key={label}
          onClick={() => onFilterClick?.(label)}
          className="h-9 px-4 rounded-lg border border-[#e2e6f0] bg-white text-sm text-[#7a84a0] hover:bg-[#f4f6fb] transition-all cursor-pointer"
        >
          {label} ▾
        </button>
      ))}
    </div>
  );
}
