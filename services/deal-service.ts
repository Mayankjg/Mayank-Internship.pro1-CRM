import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  AttachDealTagPayload,
  ChangeDealStagePayload,
  CreateDealNotePayload,
  CreateDealPayload,
  CreateDealProductPayload,
  CreateDealReminderPayload,
  CreateDealTaskPayload,
  DealActivityListData,
  DealNoteData,
  DealNoteListData,
  DealProductData,
  DealProductListData,
  DealReminderData,
  DealReminderListData,
  DealTagData,
  DealTagListData,
  DealTaskData,
  DealTaskListData,
  DeleteDealData,
  ListDealsParams,
  CreateDealData,
  GetDealData,
  ListDealsData,
  ChangeDealStageData,
  UpdateDealData,
  UpdateDealPayload,
} from "@/types";

export type {
  AttachDealTagPayload,
  ChangeDealStagePayload,
  CreateDealNotePayload,
  CreateDealPayload,
  CreateDealProductPayload,
  CreateDealReminderPayload,
  CreateDealTaskPayload,
  ListDealsParams,
  UpdateDealPayload,
};

export type ListDealsResponse       = ApiResponse<ListDealsData>;
export type GetDealResponse         = ApiResponse<GetDealData>;
export type CreateDealResponse      = ApiResponse<CreateDealData>;
export type UpdateDealResponse      = ApiResponse<UpdateDealData>;
export type ChangeDealStageResponse = ApiResponse<ChangeDealStageData>;
export type DeleteDealResponse      = ApiResponse<DeleteDealData>;

export type ListDealActivitiesResponse = ApiResponse<DealActivityListData>;
export type ListDealNotesResponse      = ApiResponse<DealNoteListData>;
export type CreateDealNoteResponse     = ApiResponse<{ note: DealNoteData }>;
export type ListDealProductsResponse   = ApiResponse<DealProductListData>;
export type CreateDealProductResponse  = ApiResponse<{ product: DealProductData }>;
export type RemoveDealProductResponse  = ApiResponse<Record<string, never>>;
export type ListDealTagsResponse       = ApiResponse<DealTagListData>;
export type AttachDealTagResponse      = ApiResponse<{ tags: DealTagData[] }>;
export type RemoveDealTagResponse      = ApiResponse<{ tags: DealTagData[] }>;
export type ListDealRemindersResponse  = ApiResponse<DealReminderListData>;
export type CreateDealReminderResponse = ApiResponse<{ reminder: DealReminderData }>;
export type ListDealTasksResponse      = ApiResponse<DealTaskListData>;
export type CreateDealTaskResponse     = ApiResponse<{ task: DealTaskData }>;

export const dealService = {
  // GET /v1/organizations/:orgId/deals
  list: (orgId: string, params?: ListDealsParams) =>
    api.get<ListDealsResponse>(API_ENDPOINTS.DEALS.LIST(orgId), { params }),

  // GET /v1/organizations/:orgId/deals/:id
  getById: (orgId: string, dealId: string) =>
    api.get<GetDealResponse>(API_ENDPOINTS.DEALS.BY_ID(orgId, dealId)),

  // POST /v1/organizations/:orgId/deals
  create: (orgId: string, payload: CreateDealPayload) =>
    api.post<CreateDealResponse>(API_ENDPOINTS.DEALS.CREATE(orgId), payload),

  // PATCH /v1/organizations/:orgId/deals/:id
  update: (orgId: string, dealId: string, payload: UpdateDealPayload) =>
    api.patch<UpdateDealResponse>(API_ENDPOINTS.DEALS.UPDATE(orgId, dealId), payload),

  // PATCH /v1/organizations/:orgId/deals/:id/stage
  changeStage: (orgId: string, dealId: string, payload: ChangeDealStagePayload) =>
    api.patch<ChangeDealStageResponse>(API_ENDPOINTS.DEALS.STAGE(orgId, dealId), payload),

  // DELETE /v1/organizations/:orgId/deals/:id
  delete: (orgId: string, dealId: string) =>
    api.delete<DeleteDealResponse>(API_ENDPOINTS.DEALS.DELETE(orgId, dealId)),

  // GET /v1/organizations/:orgId/deals/:id/activities
  getActivities: (orgId: string, dealId: string) =>
    api.get<ListDealActivitiesResponse>(API_ENDPOINTS.DEALS.ACTIVITIES(orgId, dealId)),

  // GET /v1/organizations/:orgId/deals/:id/notes
  getNotes: (orgId: string, dealId: string) =>
    api.get<ListDealNotesResponse>(API_ENDPOINTS.DEALS.NOTES(orgId, dealId)),

  // POST /v1/organizations/:orgId/deals/:id/notes
  createNote: (orgId: string, dealId: string, payload: CreateDealNotePayload) =>
    api.post<CreateDealNoteResponse>(API_ENDPOINTS.DEALS.NOTES(orgId, dealId), payload),

  // GET /v1/organizations/:orgId/deals/:id/products
  getProducts: (orgId: string, dealId: string) =>
    api.get<ListDealProductsResponse>(API_ENDPOINTS.DEALS.ADD_PRODUCT(orgId, dealId)),

  // POST /v1/organizations/:orgId/deals/:id/products
  addProduct: (orgId: string, dealId: string, payload: CreateDealProductPayload) =>
    api.post<CreateDealProductResponse>(API_ENDPOINTS.DEALS.ADD_PRODUCT(orgId, dealId), payload),

  // DELETE /v1/organizations/:orgId/deals/:id/products/:productId
  removeProduct: (orgId: string, dealId: string, productId: string) =>
    api.delete<RemoveDealProductResponse>(API_ENDPOINTS.DEALS.REMOVE_PRODUCT(orgId, dealId, productId)),

  // GET /v1/organizations/:orgId/deals/:id/tags
  getTags: (orgId: string, dealId: string) =>
    api.get<ListDealTagsResponse>(API_ENDPOINTS.DEALS.TAGS(orgId, dealId)),

  // POST /v1/organizations/:orgId/deals/:id/tags
  addTag: (orgId: string, dealId: string, payload: AttachDealTagPayload) =>
    api.post<AttachDealTagResponse>(API_ENDPOINTS.DEALS.ADD_TAG(orgId, dealId), payload),

  // DELETE /v1/organizations/:orgId/deals/:id/tags/:tagId
  removeTag: (orgId: string, dealId: string, tagId: string) =>
    api.delete<RemoveDealTagResponse>(API_ENDPOINTS.DEALS.REMOVE_TAG(orgId, dealId, tagId)),

  // GET /v1/organizations/:orgId/deals/:id/reminders
  getReminders: (orgId: string, dealId: string) =>
    api.get<ListDealRemindersResponse>(API_ENDPOINTS.DEALS.REMINDERS(orgId, dealId)),

  // POST /v1/organizations/:orgId/deals/:id/reminders
  createReminder: (orgId: string, dealId: string, payload: CreateDealReminderPayload) =>
    api.post<CreateDealReminderResponse>(API_ENDPOINTS.DEALS.REMINDERS(orgId, dealId), payload),

  // GET /v1/organizations/:orgId/deals/:id/tasks
  getTasks: (orgId: string, dealId: string) =>
    api.get<ListDealTasksResponse>(API_ENDPOINTS.DEALS.TASKS(orgId, dealId)),

  // POST /v1/organizations/:orgId/deals/:id/tasks
  createTask: (orgId: string, dealId: string, payload: CreateDealTaskPayload) =>
    api.post<CreateDealTaskResponse>(API_ENDPOINTS.DEALS.TASKS(orgId, dealId), payload),
};

