// ─── Base pipeline entity ─────────────────────────────────────────────────────

export interface PipelineData {
  id: string;
  organization_id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

// ─── Pipeline stage entity ────────────────────────────────────────────────────

export interface PipelineStageData {
  id: string;
  pipeline_id: string;
  name: string;
  position: number;
  color: string;
  created_at: string;
}

// ─── Deal entity ──────────────────────────────────────────────────────────────

export type DealStatus = 'open' | 'won' | 'lost';

export interface DealData {
  id: string;
  organization_id: string;
  pipeline_id: string;
  stage_id: string;
  contact_id: string | null;
  conversation_id?: string | null;
  assigned_to?: string | null;
  title: string;
  value: number;
  currency?: string;
  notes?: string | null;
  expected_close_date?: string | null;
  status: DealStatus;
  created_at: string;
  updated_at: string;
}

// ─── Deal with relations ──────────────────────────────────────────────────────

export interface DealWithRelations extends DealData {
  contact?: {
    id: string;
    name?: string;
    phone?: string;
    email?: string;
  } | null;
  stage?: PipelineStageData | null;
  assignee?: {
    id: string;
    full_name: string;
    email: string;
  } | null;
}

// ─── GET /v1/organizations/:orgId/pipelines → data ───────────────────────────

export interface ListPipelinesData {
  pipelines: PipelineData[];
}

// ─── POST /v1/organizations/:orgId/pipelines → data ──────────────────────────

export interface CreatePipelineData {
  pipeline: PipelineData;
}

// ─── GET /v1/organizations/:orgId/pipelines/:id → data ────────────────────────

export interface GetPipelineData {
  pipeline: PipelineData;
}

// ─── GET /v1/organizations/:orgId/pipelines/:pipelineId/stages → data ────────

export interface ListStagesData {
  stages: PipelineStageData[];
}

// ─── POST /v1/organizations/:orgId/pipelines/:pipelineId/stages → data ───────

export interface CreateStageData {
  stage: PipelineStageData;
}

// ─── GET /v1/organizations/:orgId/pipelines/:pipelineId/deals → data ─────────

export interface ListDealsData {
  deals: DealWithRelations[];
}

// ─── POST /v1/organizations/:orgId/pipelines/:pipelineId/deals → data ────────

export interface CreateDealData {
  deal: DealWithRelations;
}

// ─── GET /v1/organizations/:orgId/deals/:id → data ────────────────────────────

export interface GetDealData {
  deal: DealWithRelations;
}
