"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export const REMINDER_TABS = [
  "All",
  "Pending",
  "Today",
  "Overdue",
  "Completed",
] as const;

export type ReminderTab = (typeof REMINDER_TABS)[number];

export type ReminderTabCounts = Record<ReminderTab, number>;

export interface ReminderTabsPresenterProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  counts: ReminderTabCounts;
  onAddReminderClick?: () => void;
}

// Define colors for each tab's count badge (soft pastel colors)
const TAB_COUNT_COLORS: Record<ReminderTab, string> = {
  "All": "bg-[#60a5fa] text-white",        // Soft blue
  "Pending": "bg-[#fb923c] text-white",    // Soft orange
  "Today": "bg-[#a78bfa] text-white",      // Soft purple
  "Overdue": "bg-[#f87171] text-white",    // Soft red
  "Completed": "bg-[#34d399] text-white",  // Soft emerald
};

export function ReminderTabsPresenter({
  activeTab,
  onTabChange,
  counts,
  onAddReminderClick,
}: ReminderTabsPresenterProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex flex-wrap gap-2 bg-[#f4f6fb] p-2 rounded-md">
        {REMINDER_TABS.map((tab) => {
          const count = counts[tab];
          const isActive = activeTab === tab;
          const countColorClass = TAB_COUNT_COLORS[tab];
          
          const displayCount = count > 99 ? '99+' : count;
          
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
      
      {/* Add Reminder Button */}
      {onAddReminderClick && (
        <Button onClick={onAddReminderClick}>
          <Plus className="h-4 w-4 mr-1" /> New Reminder
        </Button>
      )}
    </div>
  );
}
