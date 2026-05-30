"use client";

import { GitBranch, Plus, ChevronDown, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Pipeline } from "@/types/pipeline";

export interface PipelineHeaderPresenterProps {
  pipelines: Pipeline[];
  selectedPipeline: Pipeline | null;
  onPipelineSelect: (pipelineId: string) => void;
  onAddPipeline: () => void;
  onAddDeal: () => void;
  onManageSettings: () => void;
  hasStages: boolean;
}

export function PipelineHeaderPresenter({
  pipelines,
  selectedPipeline,
  onPipelineSelect,
  onAddPipeline,
  onAddDeal,
  onManageSettings,
  hasStages,
}: PipelineHeaderPresenterProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        {/* Pipeline selector dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 hover:bg-gray-50 transition-colors">
            <GitBranch className="h-4 w-4 text-primary" />
            <span className="font-semibold">
              {selectedPipeline?.name ?? "Select Pipeline"}
            </span>
            <ChevronDown className="h-4 w-4 text-gray-500" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="w-64 border-gray-200 bg-white"
          >
            {pipelines.length === 0 && (
              <DropdownMenuItem disabled className="text-gray-500">
                No pipelines yet
              </DropdownMenuItem>
            )}
            {pipelines.map((p) => (
              <DropdownMenuItem
                key={p.id}
                onClick={() => onPipelineSelect(p.id)}
                className={
                  p.id === selectedPipeline?.id
                    ? "text-primary bg-primary/5"
                    : "text-gray-700"
                }
              >
                <GitBranch className="mr-2 h-3.5 w-3.5" />
                {p.name}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator className="bg-gray-200" />
            {selectedPipeline && (
              <DropdownMenuItem
                onClick={onManageSettings}
                className="text-gray-700"
              >
                <Settings className="mr-2 h-3.5 w-3.5" />
                Manage Pipelines
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          onClick={onAddPipeline}
          className="border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
        >
          <Plus className="mr-1 h-4 w-4" />
          Add Pipeline
        </Button>
        <Button
          onClick={onAddDeal}
          disabled={!selectedPipeline || !hasStages}
          className="bg-primary text-white hover:bg-primary/90"
        >
          <Plus className="mr-1 h-4 w-4" />
          Add Deal
        </Button>
      </div>
    </div>
  );
}
