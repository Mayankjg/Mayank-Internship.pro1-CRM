/**
 * UI-layer types for Pipeline feature.
 * Transforms API snake_case to camelCase for React components.
 */

import type {
  PipelineData,
  PipelineStageData,
  DealData,
  DealWithRelations,
  DealStatus,
} from "./pipeline.api";

// ─── UI Pipeline ──────────────────────────────────────────────────────────────

export interface UIPipeline {
  id: string;
  organizationId: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export function toUIPipeline(data: PipelineData): UIPipeline {
  return {
    id: data.id,
    organizationId: data.organization_id,
    name: data.name,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

// ─── UI Pipeline Stage ────────────────────────────────────────────────────────

export interface UIPipelineStage {
  id: string;
  pipelineId: string;
  name: string;
  position: number;
  color: string;
  createdAt: string;
}

export function toUIPipelineStage(data: PipelineStageData): UIPipelineStage {
  return {
    id: data.id,
    pipelineId: data.pipeline_id,
    name: data.name,
    position: data.position,
    color: data.color,
    createdAt: data.created_at,
  };
}

// ─── UI Deal ──────────────────────────────────────────────────────────────────

export interface UIDeal {
  id: string;
  organizationId: string;
  pipelineId: string;
  stageId: string;
  contactId: string | null;
  conversationId?: string | null;
  assignedTo?: string | null;
  title: string;
  value: number;
  currency?: string;
  notes?: string | null;
  expectedCloseDate?: string | null;
  status: DealStatus;
  createdAt: string;
  updatedAt: string;
  contact?: {
    id: string;
    name?: string;
    phone?: string;
    email?: string;
  } | null;
  stage?: UIPipelineStage | null;
  assignee?: {
    id: string;
    fullName: string;
    email: string;
  } | null;
}

export function toUIDeal(data: DealWithRelations): UIDeal {
  return {
    id: data.id,
    organizationId: data.organization_id,
    pipelineId: data.pipeline_id,
    stageId: data.stage_id,
    contactId: data.contact_id,
    conversationId: data.conversation_id,
    assignedTo: data.assigned_to,
    title: data.title,
    value: data.value,
    currency: data.currency,
    notes: data.notes,
    expectedCloseDate: data.expected_close_date,
    status: data.status,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
    contact: data.contact,
    stage: data.stage ? toUIPipelineStage(data.stage) : null,
    assignee: data.assignee
      ? {
          id: data.assignee.id,
          fullName: data.assignee.full_name,
          email: data.assignee.email,
        }
      : null,
  };
}
