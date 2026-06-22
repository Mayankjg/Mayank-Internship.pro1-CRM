export type {
  PipelineData,
  PipelineStageData,
  DealData,
  DealWithRelations,
  DealStatus,
  ListPipelinesData,
  CreatePipelineData,
  GetPipelineData,
  ListStagesData,
  CreateStageData,
  ListDealsData,
  CreateDealData,
  GetDealData,
} from "./pipeline.api";

export type {
  CreatePipelinePayload,
  UpdatePipelinePayload,
  CreateStagePayload,
  UpdateStagePayload,
  BatchUpdateStagesPayload,
  CreateDealPayload,
  UpdateDealPayload,
} from "./pipeline.payload";

export type { UIPipeline, UIPipelineStage, UIDeal } from "./pipeline.ui";
export { toUIPipeline, toUIPipelineStage, toUIDeal } from "./pipeline.ui";

// Aliases for backward compatibility with components
export type { UIPipeline as Pipeline } from "./pipeline.ui";
export type { UIPipelineStage as PipelineStage } from "./pipeline.ui";
export type { UIDeal as Deal } from "./pipeline.ui";
