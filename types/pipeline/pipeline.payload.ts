/**
 * Request payload types for Pipeline endpoints.
 */

// ─── POST /v1/organizations/:orgId/pipelines ──────────────────────────────────

export interface CreatePipelinePayload {
  name: string;
}

// ─── PUT /v1/organizations/:orgId/pipelines/:id ───────────────────────────────

export interface UpdatePipelinePayload {
  name?: string;
}

// ─── POST /v1/organizations/:orgId/pipelines/:pipelineId/stages ──────────────

export interface CreateStagePayload {
  name: string;
  color: string;
  position: number;
}

// ─── PUT /v1/organizations/:orgId/pipelines/:pipelineId/stages/:id ───────────

export interface UpdateStagePayload {
  name?: string;
  color?: string;
  position?: number;
}

// ─── Batch update stages (for reordering) ─────────────────────────────────────

export interface BatchUpdateStagesPayload {
  stages: Array<{
    id: string;
    name?: string;
    color?: string;
    position: number;
  }>;
}

// ─── POST /v1/organizations/:orgId/pipelines/:pipelineId/deals ───────────────

export interface CreateDealPayload {
  title: string;
  value: number;
  currency?: string;
  contact_id: string;
  stage_id: string;
  assigned_to?: string | null;
  notes?: string | null;
  expected_close_date?: string | null;
}

// ─── PUT /v1/organizations/:orgId/deals/:id ───────────────────────────────────

export interface UpdateDealPayload {
  title?: string;
  value?: number;
  currency?: string;
  contact_id?: string;
  stage_id?: string;
  assigned_to?: string | null;
  notes?: string | null;
  expected_close_date?: string | null;
  status?: 'open' | 'won' | 'lost';
}
