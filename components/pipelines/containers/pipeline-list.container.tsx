"use client";

import { useState, useCallback, useEffect } from "react";
import { useOrgStore } from "@/stores/org-store";
import type { Deal, Pipeline, PipelineStage } from "@/types/pipeline";
import {
  PipelineHeaderPresenter,
  PipelineEmptyStatePresenter,
  PipelineBoardPresenter,
  PipelineAnalyticsPresenter,
  CreatePipelineDialogPresenter,
} from "../presenters";
import {
  samplePipelines,
  sampleStages,
  sampleDeals,
  getPipelineStages,
  getPipelineDeals,
} from "@/mocks";

// Default stages to create with new pipeline
const DEFAULT_STAGES = [
  { name: "New Lead", color: "#3b82f6", position: 0 },
  { name: "Qualified", color: "#eab308", position: 1 },
  { name: "Proposal Sent", color: "#f97316", position: 2 },
  { name: "Negotiation", color: "#8b5cf6", position: 3 },
  { name: "Won", color: "#22c55e", position: 4 },
];

export function PipelineListContainer() {
  const { activeOrg } = useOrgStore();
  const orgId = activeOrg?.id ?? "";

  // State
  const [selectedPipelineId, setSelectedPipelineId] = useState<string>("");
  const [newPipelineOpen, setNewPipelineOpen] = useState(false);
  const [newPipelineName, setNewPipelineName] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [dealFormOpen, setDealFormOpen] = useState(false);
  const [editingDeal, setEditingDeal] = useState<Deal | null>(null);
  const [defaultStageId, setDefaultStageId] = useState<string>("");

  // Mock data (replace with API calls later)
  const [pipelines, setPipelines] = useState<Pipeline[]>(samplePipelines);
  const [stages, setStages] = useState<PipelineStage[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const loadingPipelines = false;

  // Auto-select first pipeline when pipelines load
  useEffect(() => {
    if (pipelines.length > 0 && !selectedPipelineId) {
      setSelectedPipelineId(pipelines[0].id);
    }
  }, [pipelines, selectedPipelineId]);

  // Load stages and deals when pipeline changes
  useEffect(() => {
    if (selectedPipelineId) {
      setStages(getPipelineStages(selectedPipelineId));
      setDeals(getPipelineDeals(selectedPipelineId));
    } else {
      setStages([]);
      setDeals([]);
    }
  }, [selectedPipelineId]);

  // Handlers
  const handleCreatePipeline = useCallback(() => {
    if (!newPipelineName.trim()) return;

    setIsCreating(true);
    
    // Mock: Create new pipeline
    const newPipeline: Pipeline = {
      id: `pipeline-${Date.now()}`,
      organizationId: orgId,
      name: newPipelineName.trim(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setPipelines([...pipelines, newPipeline]);
    setNewPipelineName("");
    setNewPipelineOpen(false);
    setSelectedPipelineId(newPipeline.id);
    setIsCreating(false);

    // Mock: Create default stages for new pipeline
    const newStages = DEFAULT_STAGES.map((stage, index) => ({
      id: `stage-${Date.now()}-${index}`,
      pipelineId: newPipeline.id,
      name: stage.name,
      position: stage.position,
      color: stage.color,
      createdAt: new Date().toISOString(),
    }));

    setStages(newStages);
  }, [newPipelineName, pipelines, orgId]);

  const handleDealMoved = useCallback(
    (dealId: string, newStageId: string) => {
      // Mock: Update deal stage
      setDeals((prevDeals) =>
        prevDeals.map((deal) =>
          deal.id === dealId ? { ...deal, stageId: newStageId } : deal
        )
      );
    },
    []
  );

  const handleAddDeal = useCallback(
    (stageId?: string) => {
      setEditingDeal(null);
      setDefaultStageId(stageId ?? stages[0]?.id ?? "");
      setDealFormOpen(true);
    },
    [stages]
  );

  const handleEditDeal = useCallback((deal: Deal) => {
    setEditingDeal(deal);
    setDefaultStageId(deal.stageId);
    setDealFormOpen(true);
  }, []);

  const selectedPipeline = pipelines.find((p) => p.id === selectedPipelineId);

  // Loading state
  if (loadingPipelines) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-8 w-48 animate-pulse rounded bg-slate-800" />
          <div className="h-9 w-28 animate-pulse rounded-lg bg-slate-800" />
        </div>
        <div className="flex gap-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-96 w-72 animate-pulse rounded-xl bg-slate-800/50"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <PipelineHeaderPresenter
        pipelines={pipelines}
        selectedPipeline={selectedPipeline ?? null}
        onPipelineSelect={setSelectedPipelineId}
        onAddPipeline={() => setNewPipelineOpen(true)}
        onAddDeal={() => handleAddDeal()}
        onManageSettings={() => setSettingsOpen(true)}
        hasStages={stages.length > 0}
      />

      {/* Content */}
      {pipelines.length === 0 ? (
        <PipelineEmptyStatePresenter
          onCreatePipeline={() => setNewPipelineOpen(true)}
        />
      ) : (
        <>
          {selectedPipelineId && (
            <>
              <PipelineAnalyticsPresenter stages={stages} deals={deals} />
              <PipelineBoardPresenter
                stages={stages}
                deals={deals}
                onDealMoved={handleDealMoved}
                onAddDeal={handleAddDeal}
                onEditDeal={handleEditDeal}
              />
            </>
          )}
        </>
      )}

      {/* Create Pipeline Dialog */}
      <CreatePipelineDialogPresenter
        open={newPipelineOpen}
        onOpenChange={setNewPipelineOpen}
        name={newPipelineName}
        onNameChange={setNewPipelineName}
        onCreate={handleCreatePipeline}
        isCreating={isCreating}
      />

      {/* TODO: Add Pipeline Settings Dialog */}
      {/* TODO: Add Deal Form Sheet */}
    </div>
  );
}
