"use client";

import React from "react";
import { Handshake, Plus, LayoutGrid, List } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DealHeaderPresenterProps {
  viewMode: "kanban" | "table";
  onViewModeChange: (mode: "kanban" | "table") => void;
  onAddClick: () => void;
}

export function DealHeaderPresenter({
  viewMode,
  onViewModeChange,
  onAddClick,
}: DealHeaderPresenterProps) {
  return (
    <div className="w-full flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <Handshake className="h-6 w-6 text-gray-900" />
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Deals</h1>
        </div>
        <p className="text-gray-500 mt-1">
          Manage your active deals and track revenue.
        </p>
      </div>

      {/* View Switcher and Action Button */}
      <div className="flex items-center gap-3 shrink-0">
        {/* Custom Switcher */}
        <div className="border border-[#e2e6f0] rounded-lg p-0.5 flex items-center bg-slate-50/50 h-9">
          <button
            onClick={() => onViewModeChange("kanban")}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer h-full ${
              viewMode === "kanban"
                ? "bg-white text-slate-900 shadow-sm border border-slate-200/40"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" /> Kanban
          </button>
          <button
            onClick={() => onViewModeChange("table")}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer h-full ${
              viewMode === "table"
                ? "bg-white text-slate-900 shadow-sm border border-slate-200/40"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <List className="h-3.5 w-3.5" /> Table
          </button>
        </div>

        <Button onClick={onAddClick}>
          <Plus className="h-4 w-4 mr-1" /> New Deal
        </Button>
      </div>
    </div>
  );
}