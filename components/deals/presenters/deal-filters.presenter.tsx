"use client";

import React from "react";
import { Search } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface PipelineOption {
  id: string;
  name: string;
}

interface StageOption {
  id: string;
  name: string;
}

interface DealFiltersPresenterProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  pipelineFilter: string;
  onPipelineChange: (val: string) => void;
  stageFilter: string;
  onStageChange: (val: string) => void;
  showDeleted: boolean;
  onShowDeletedChange: (val: boolean) => void;
  stages: StageOption[];
  pipelines: PipelineOption[];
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
  pipelines,
}: DealFiltersPresenterProps) {
  const selectedPipeline = pipelines.find((pipe) => pipe.id === pipelineFilter);
  const selectedStage = stages.find((stage) => stage.id === stageFilter);

  return (
    <div className="flex gap-2 flex-wrap items-center">
      <div className="flex items-center gap-2 border border-[#e2e6f0] bg-white rounded-lg px-3 h-9 flex-1 min-w-[220px]">
        <Search size={16} className="text-[#000000]" />
        <input
          placeholder="Search by title..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="bg-transparent outline-none text-sm w-full"
        />
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className={cn(
              "h-9 px-4 rounded-lg border text-sm transition-all cursor-pointer flex items-center gap-2",
              pipelineFilter
                ? "border-primary bg-primary/5 text-primary font-medium"
                : "border-[#e2e6f0] bg-white text-[#000000] hover:bg-[#f4f6fb]"
            )}
          >
            {selectedPipeline?.name || "Pipeline"}
            {pipelineFilter && (
              <Badge variant="blue" className="ml-1 h-5 min-w-5 px-1.5">
                1
              </Badge>
            )}
            <span className="ml-1">▾</span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-48">
          {pipelines.length > 0 ? (
            pipelines.map((pipe) => (
              <DropdownMenuItem key={pipe.id} onClick={() => onPipelineChange(pipe.id)}>
                {pipe.name}
              </DropdownMenuItem>
            ))
          ) : (
            <div className="px-2 py-3 text-xs text-muted-foreground text-center">
              No pipelines available
            </div>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className={cn(
              "h-9 px-4 rounded-lg border text-sm transition-all cursor-pointer flex items-center gap-2",
              stageFilter !== "all"
                ? "border-primary bg-primary/5 text-primary font-medium"
                : "border-[#e2e6f0] bg-white text-[#000000] hover:bg-[#f4f6fb]"
            )}
          >
            {selectedStage?.name || "Stage"}
            {stageFilter !== "all" && (
              <Badge variant="blue" className="ml-1 h-5 min-w-5 px-1.5">
                1
              </Badge>
            )}
            <span className="ml-1">▾</span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-48">
          <DropdownMenuItem onClick={() => onStageChange("all")}>
            All Stages
          </DropdownMenuItem>
          {stages.map((stage) => (
            <DropdownMenuItem key={stage.id} onClick={() => onStageChange(stage.id)}>
              {stage.name}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <button
        onClick={() => onShowDeletedChange(!showDeleted)}
        className={cn(
          "h-9 px-4 rounded-lg border text-sm transition-all cursor-pointer",
          showDeleted
            ? "border-primary bg-primary/5 text-primary font-medium"
            : "border-[#e2e6f0] bg-white text-[#000000] hover:bg-[#f4f6fb]"
        )}
      >
        Deleted
      </button>
    </div>
  );
}
