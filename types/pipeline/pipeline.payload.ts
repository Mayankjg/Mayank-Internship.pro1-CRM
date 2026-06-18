export interface CreatePipelinePayload {
  name: string;
  description?: string | null;
  is_default?: boolean;
}

export type UpdatePipelinePayload = Partial<CreatePipelinePayload>;

export interface CreateStagePayload {
  name: string;
  position?: number;
  color?: string | null;
  probability?: number | null;
}

export type UpdateStagePayload = Partial<CreateStagePayload>;

export interface BatchUpdateStagesPayload {
  stages: Array<{
    id: string;
    position: number;
  }>;
}
