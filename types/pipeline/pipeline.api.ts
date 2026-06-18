export interface PipelineStageData {
  id: string;
  pipeline_id: string;
  name: string;
  position: number;
  color: string | null;
  probability?: number | null;
  created_at: string;
  updated_at?: string | null;
}

export interface PipelineData {
  id: string;
  organization_id: string;
  name: string;
  description?: string | null;
  is_default?: boolean | 0 | 1;
  created_at: string;
  updated_at?: string | null;
  stages?: PipelineStageData[];
}

export interface ListPipelinesData {
  pipelines: PipelineData[];
}

export interface CreatePipelineData {
  pipeline: PipelineData;
}

export interface GetPipelineData {
  pipeline: PipelineData;
}

export interface ListStagesData {
  stages: PipelineStageData[];
}

export interface CreateStageData {
  stage: PipelineStageData;
}
