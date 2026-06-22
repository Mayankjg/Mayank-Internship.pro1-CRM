export * from "./deal.constants";

export type {
  DealProductData,
  DealListProductData,
  DealTagData,
  DealTaskData,
  DealReminderData,
  DealNoteData,
  DealActivityData,
  DealTaskListData,
  DealReminderListData,
  DealNoteListData,
  DealActivityListData,
  DealProductListData,
  DealTagListData,
  DealData,
  DealListItem,
  DealTabCounts,
  ListDealsData,
  GetDealData,
  CreateDealData,
  UpdateDealData,
  ChangeDealStageData,
  DeleteDealData,
} from "./deal.api";

export {
  dealStageSchema,
  listDealsParamsSchema,
  dealProductPayloadSchema,
  createDealPayloadSchema,
  updateDealPayloadSchema,
  changeDealStagePayloadSchema,
  createDealTaskPayloadSchema,
  createDealReminderPayloadSchema,
  createDealNotePayloadSchema,
  attachDealTagPayloadSchema,
  createDealProductPayloadSchema,
} from "./deal.schema";

export type {
  ListDealsParams,
  CreateDealPayload,
  UpdateDealPayload,
  ChangeDealStagePayload,
  DealProductPayload,
  CreateDealTaskPayload,
  CreateDealReminderPayload,
  CreateDealNotePayload,
  AttachDealTagPayload,
  CreateDealProductPayload,
} from "./deal.payload";

export type {
  UIDealProduct,
  UIDeal,
} from "./deal.ui";

export {
  toUIDealProduct,
  toUIDeal,
} from "./deal.ui";

