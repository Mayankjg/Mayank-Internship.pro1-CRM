"use client";

import React from "react";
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

interface DealFiltersPresenterProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  pipelineFilter: string;
  onPipelineChange: (val: string) => void;
  stageFilter: string;
  onStageChange: (val: string) => void;
  showDeleted: boolean;
  onShowDeletedChange: (val: boolean) => void;
  stages: string[];
}

export function DealFiltersPresenter({
  searchQuery,
  onSearchChange,
  pipelineFilter,
  onPipelineChange,
  stageFilter,
  onStageChange,
  showDeleted,
  onShowDeletedChange,
  stages,
}: DealFiltersPresenterProps) {
  return (
    <div className="bg-white border border-[#e2e6f0] rounded-2xl p-5 shadow-sm flex flex-col gap-4">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* SEARCH block */}
        <div className="lg:col-span-2 flex flex-col gap-2">
          <span className="text-2xs font-bold text-label tracking-wider uppercase">
            SEARCH
          </span>
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by title..."
              className="pl-9 h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
            />
          </div>
        </div>

        {/* PIPELINE block */}
        <div className="flex flex-col gap-2">
          <span className="text-2xs font-bold text-label tracking-wider uppercase">
            PIPELINE
          </span>
          <Select value={pipelineFilter} onValueChange={onPipelineChange}>
            <SelectTrigger className="w-full border-[#e2e6f0] !h-9 rounded-lg text-sm bg-white">
              <SelectValue placeholder="Select Pipeline" />
            </SelectTrigger>
            <SelectContent className="bg-white border border-[#e2e6f0]">
              <SelectItem value="default">Default Pipeline</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* PIPELINE STAGE block */}
        <div className="flex flex-col gap-2">
          <span className="text-2xs font-bold text-label tracking-wider uppercase">
            STAGE
          </span>
          <Select value={stageFilter} onValueChange={onStageChange}>
            <SelectTrigger className="w-full border-[#e2e6f0] !h-9 rounded-lg text-sm bg-white">
              <SelectValue placeholder="Select Stage" />
            </SelectTrigger>
            <SelectContent className="bg-white border border-[#e2e6f0]">
              <SelectItem value="all">All Stages</SelectItem>
              {stages.map((stg) => (
                <SelectItem key={stg} value={stg.toLowerCase()}>
                  {stg}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Deleted / Advanced filter options */}
      <div className="flex items-center gap-3 pt-1 border-t border-slate-50">
        <Switch
          id="deleted-toggle"
          checked={showDeleted}
          onCheckedChange={onShowDeletedChange}
          className="cursor-pointer"
        />
        <label
          htmlFor="deleted-toggle"
          className="text-sm font-medium text-muted-foreground cursor-pointer"
        >
          Show Deleted
        </label>
      </div>
    </div>
  );
}