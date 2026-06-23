"use client";

import React from "react";
import { Plus, LayoutGrid, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEAL_TABS, type DealTab } from "@/types";

export type DealTabCounts = Record<DealTab, number>;

interface DealHeaderPresenterProps {
  viewMode: "kanban" | "table";
  onViewModeChange: (mode: "kanban" | "table") => void;
  activeTab: DealTab;
  onTabChange: (tab: DealTab) => void;
  counts: DealTabCounts;
  onAddClick?: () => void;
}

const TAB_COUNT_COLORS: Record<DealTab, string> = {
  All: "bg-[#60a5fa] text-white",
  New: "bg-[#4ade80] text-white",
  Proposal: "bg-[#f59e0b] text-white",
  Negotiation: "bg-[#a78bfa] text-white",
  Won: "bg-[#34d399] text-white",
  Lost: "bg-[#64748b] text-white",
};

export function DealHeaderPresenter({
  viewMode,
  onViewModeChange,
  activeTab,
  onTabChange,
  counts,
  onAddClick,
}: DealHeaderPresenterProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex flex-wrap gap-2 bg-[#f4f6fb] rounded-md">
        {DEAL_TABS.map((tab) => {
          const isActive = activeTab === tab;
          const displayCount = counts[tab] > 99 ? "99+" : counts[tab];

          return (
            <button
              key={tab}
              onClick={() => onTabChange(tab)}
              className={`inline-flex items-center gap-2.5 px-4 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                isActive
                  ? "bg-[#00b87a] text-white"
                  : "text-[#000000] hover:text-gray-700"
              }`}
            >
              <span>{tab}</span>
              <span
                className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${TAB_COUNT_COLORS[tab]}`}
              >
                {displayCount}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div className="border border-[#e2e6f0] rounded-lg p-0.5 flex items-center bg-slate-50/50 h-9">
          <button
            onClick={() => onViewModeChange("kanban")}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer h-full border ${
              viewMode === "kanban"
                ? "bg-white text-slate-900 shadow-sm border-slate-200/40"
                : "text-slate-600 hover:text-slate-900 border-transparent"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" /> Kanban
          </button>
          <button
            onClick={() => onViewModeChange("table")}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer h-full border ${
              viewMode === "table"
                ? "bg-white text-slate-900 shadow-sm border-slate-200/40"
                : "text-slate-600 hover:text-slate-900 border-transparent"
            }`}
          >
            <List className="h-3.5 w-3.5" /> Table
          </button>
        </div>

        {onAddClick && (
          <Button onClick={onAddClick}>
            <Plus className="h-4 w-4 mr-1" /> New Deal
          </Button>
        )}
      </div>
    </div>
  );
}
