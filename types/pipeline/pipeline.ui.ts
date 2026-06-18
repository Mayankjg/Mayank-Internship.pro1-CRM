import type { PipelineData, PipelineStageData } from "./pipeline.api";

export interface PipelineStage {
  id: string;
  pipelineId: string;
  name: string;
  position: number;
  color: string;
  probability?: number | null;
  createdAt: string;
  updatedAt?: string | null;
}

export interface Pipeline {
  id: string;
  organizationId: string;
  name: string;
  description?: string | null;
  isDefault?: boolean;
  createdAt: string;
  updatedAt?: string | null;
  stages?: PipelineStage[];
}

export interface PipelineDealContact {
  id: string;
  name: string;
  phone?: string | null;
  email?: string | null;
}

export interface PipelineDealAssignee {
  id: string;
  fullName: string;
  email?: string | null;
}

export interface Deal {
  id: string;
  organizationId: string;
  pipelineId: string;
  stageId: string;
  contactId: string | null;
  conversationId: string | null;
  assignedTo: string | null;
  title: string;
  value: number;
  currency: string;
  notes?: string | null;
  expectedCloseDate?: string | null;
  status: "open" | "won" | "lost" | string;
  createdAt: string;
  updatedAt?: string | null;
  contact?: PipelineDealContact | null;
  stage?: PipelineStage | null;
  assignee?: PipelineDealAssignee | null;
}

export function toUIPipelineStage(stage: PipelineStageData): PipelineStage {
  return {
    id: stage.id,
    pipelineId: stage.pipeline_id,
    name: stage.name,
    position: stage.position,
    color: stage.color ?? "#94a3b8",
    probability: stage.probability,
    createdAt: stage.created_at,
    updatedAt: stage.updated_at,
  };
}

export function toUIPipeline(pipeline: PipelineData): Pipeline {
  return {
    id: pipeline.id,
    organizationId: pipeline.organization_id,
    name: pipeline.name,
    description: pipeline.description,
    isDefault: Boolean(pipeline.is_default),
    createdAt: pipeline.created_at,
    updatedAt: pipeline.updated_at,
    stages: pipeline.stages?.map(toUIPipelineStage),
  };
}
