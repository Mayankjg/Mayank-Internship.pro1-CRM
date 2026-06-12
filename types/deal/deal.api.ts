import type { PipelineStageData } from "../pipeline/pipeline.api";

export type DealApiStatus = "open" | "won" | "lost";

export interface DealApiData {
  id: string;
  organization_id: string;
  pipeline_id: string;
  stage_id?: string;
  contact_id: string | null;
  conversation_id?: string | null;
  assigned_to?: string | null;
  title: string;
  value: string | number;
  currency?: string;
  notes?: string | null;
  expected_close_date?: string | null;
  status: DealApiStatus;
  created_at: string;
  updated_at: string;
  
  // Flat API properties
  contact_name?: string | null;
  contact_email?: string | null;
  contact_phone?: string | null;
  contact_company?: string | null;

  // Relations
  contact?: {
    id: string;
    name?: string;
    phone?: string;
    email?: string;
  } | null;
  stage?: string | PipelineStageData | null;
  assignee?: {
    id: string;
    full_name: string;
    email: string;
  } | null;
}

export interface ListDealsData {
  deals: DealApiData[];
}

export interface GetDealData {
  deal: DealApiData;
}

export interface CreateDealData {
  deal: DealApiData;
}

export interface UpdateDealData {
  deal: DealApiData;
}

export type DeleteDealData = Record<string, never>;
