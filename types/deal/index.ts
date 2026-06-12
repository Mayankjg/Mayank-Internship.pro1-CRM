export * from "./deal.constants";

export type {
  DealProductData,
  DealData,
  DealTabCounts,
  ListDealsData,
  GetDealData,
  CreateDealData,
  UpdateDealData,
  ChangeDealStageData,
  DeleteDealData,
} from "./deal.api";

export type {
  ListDealsParams,
  CreateDealPayload,
  UpdateDealPayload,
  ChangeDealStagePayload,
  DealProductPayload,
} from "./deal.payload";

export type {
  UIDealProduct,
  UIDeal,
} from "./deal.ui";

export {
  toUIDealProduct,
  toUIDeal,
} from "./deal.ui";
