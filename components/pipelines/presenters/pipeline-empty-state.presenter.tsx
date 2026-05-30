"use client";

import { GitBranch, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface PipelineEmptyStatePresenterProps {
  onCreatePipeline: () => void;
}

export function PipelineEmptyStatePresenter({
  onCreatePipeline,
}: PipelineEmptyStatePresenterProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 py-20">
      <GitBranch className="h-12 w-12 text-gray-400" />
      <h3 className="mt-4 text-lg font-medium text-gray-900">
        No pipelines yet
      </h3>
      <p className="mt-2 text-sm text-gray-500">
        Create a pipeline to start tracking deals
      </p>
      <Button
        onClick={onCreatePipeline}
        className="mt-4 bg-primary text-white hover:bg-primary/90"
      >
        <Plus className="mr-1 h-4 w-4" />
        Create Pipeline
      </Button>
    </div>
  );
}
