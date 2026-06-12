import type { DealApiStatus } from "./deal.api";

export interface ListDealsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: DealApiStatus;
  stage?: string;
  stage_id?: string;
  contact_id?: string;
  assigned_to?: string;
}

export interface CreateDealPayload {
  title: string;
  value: number;
  currency?: string;
  contact_id?: string | null;
  stage?: string;
  stage_id?: string;
  assigned_to?: string | null;
  notes?: string | null;
  expected_close_date?: string | null;
}

export interface UpdateDealPayload {
  title?: string;
  value?: number;
  currency?: string;
  contact_id?: string | null;
  stage?: string;
  stage_id?: string;
  assigned_to?: string | null;
  notes?: string | null;
  expected_close_date?: string | null;
  status?: DealApiStatus;
}

export interface UpdateDealStagePayload {
  stage?: string;
  stage_id?: string;
}
