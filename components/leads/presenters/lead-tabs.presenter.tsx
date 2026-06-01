"use client";

import { Button } from "@/components/ui/button";

export const LEAD_TABS = [
  "All",
  "New",
  "Unassigned",
  "Today",
  "Missed",
  "Hot",
  "Demo Scheduled",
  "Won",
  "Lost",
] as const;

export type LeadTab = (typeof LEAD_TABS)[number];

export type LeadTabCounts = Record<LeadTab, number>;

export interface LeadTabsPresenterProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  counts: LeadTabCounts;
  onAddLeadClick?: () => void;
}

// Define colors for each tab's count badge
const TAB_COUNT_COLORS: Record<LeadTab, string> = {
  "All": "bg-blue-500 text-white",
  "New": "bg-green-500 text-white",
  "Unassigned": "bg-orange-500 text-white",
  "Today": "bg-purple-500 text-white",
  "Missed": "bg-red-500 text-white",
  "Hot": "bg-red-600 text-white",
  "Demo Scheduled": "bg-cyan-500 text-white",
  "Won": "bg-emerald-500 text-white",
  "Lost": "bg-gray-500 text-white",
};

export function LeadTabsPresenter({
  activeTab,
  onTabChange,
  counts,
  onAddLeadClick,
}: LeadTabsPresenterProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex flex-wrap gap-2">
        {LEAD_TABS.map((tab) => {
          const count = counts[tab];
          const isActive = activeTab === tab;
          const countColorClass = TAB_COUNT_COLORS[tab];
          
          return (
            <button
              key={tab}
              onClick={() => onTabChange(tab)}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                isActive
                  ? "bg-[#00b87a] text-white"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <span>{tab}</span>
              <span
                className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-bold ${countColorClass}`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
      
      {/* Add Lead Button */}
      {onAddLeadClick && (
        <Button
          onClick={onAddLeadClick}
          className="bg-[#00b87a] hover:bg-[#00a36c] text-white shadow-sm"
        >
          + Add Lead
        </Button>
      )}
    </div>
  );
}
