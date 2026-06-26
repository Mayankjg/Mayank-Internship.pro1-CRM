"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export const LEAD_TABS = [
  "All",
  // "My Leads",
  "New",
  "Unassigned",
  "Today",
  "Upcoming",
  "Missed",
  "Hot",
  "Won",
  "Lost",
  "Void",
] as const;

export type LeadTab = (typeof LEAD_TABS)[number];

export type LeadTabCounts = Record<LeadTab, number>;

export interface LeadTabsPresenterProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  counts: LeadTabCounts;
  onAddLeadClick?: () => void;
}

// Define colors for each tab's count badge (soft pastel colors)
const TAB_COUNT_COLORS: Record<LeadTab, string> = {
  "All": "bg-[#60a5fa] text-white",        // Soft blue
  // "My Leads": "bg-[#6366f1] text-white",  // Indigo
  "New": "bg-[#4ade80] text-white",        // Soft green
  "Unassigned": "bg-[#fb923c] text-white", // Soft orange
  "Today": "bg-[#a78bfa] text-white",      // Soft purple
  "Upcoming": "bg-[#a656a6] text-white",   
  "Missed": "bg-[#f87171] text-white",     // Soft red
  "Hot": "bg-[#ef4444] text-white",        // Soft red (darker)
  "Won": "bg-[#34d399] text-white",        // Soft emerald
  "Lost": "bg-[#64748b] text-white",       // Soft gray
  "Void": "bg-[#94a3b8] text-white",     // Soft slate
};

export function LeadTabsPresenter({
  activeTab,
  onTabChange,
  counts,
  onAddLeadClick,
}: LeadTabsPresenterProps) {
  return (
    <div className="flex items-center justify-between gap-4 ">
      <div className="flex flex-wrap gap-2 bg-[#f4f6fb] rounded-md">
        {LEAD_TABS.map((tab) => {
          const count = counts[tab] ?? 0;
          const isActive = activeTab === tab;
          const countColorClass = TAB_COUNT_COLORS[tab];
          
          const displayCount = count > 99 ? '99+' : count.toString();
          
          return (
            <button
              key={tab}
              onClick={() => onTabChange(tab)}
              className={`inline-flex items-center gap-2.5 px-4 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                isActive
                  ? "bg-[#00b87a] text-white"
                  : "text-[#0000000] hover:text-gray-700"
              }`}
            >
              <span>{tab}</span>
              <span
                className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${countColorClass}`}
              >
                {displayCount}
              </span>
            </button>
          );
        })}
      </div>
      
      {/* Add Lead Button */}
      {onAddLeadClick && (
        <Button onClick={onAddLeadClick}>
          <Plus className="h-4 w-4 mr-1" /> Add Lead
        </Button>
      )}
    </div>
  );
}
