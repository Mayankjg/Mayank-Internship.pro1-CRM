import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  ListLeadsParams,
  CreateLeadPayload,
  UpdateLeadPayload,
  CreateLeadNotePayload,
  CreateLeadReminderPayload,
  CreateLeadTaskPayload,
  AttachLeadProductPayload,
  AttachLeadTagPayload,
  ChangeLeadStatusPayload,
  VoidLeadPayload,
  TransferLeadPayload,
  BulkTransferLeadPayload,
  BulkLeadPayload,
  ListLeadsData,
  GetLeadData,
  CreateLeadData,
  UpdateLeadData,
  ChangeLeadStatusData,
  VoidLeadData,
  RestoreLeadData,
  DeleteLeadData,
  ListLeadActivitiesData,
  ListLeadNotesData,
  ListLeadRemindersData,
  ListLeadTasksData,
  ListLeadProductsData,
  ListLeadTagsData,
  CreateLeadNoteData,
  CreateLeadReminderData,
  CreateLeadTaskData,
  AttachLeadProductData,
  RemoveLeadProductData,
  AddLeadTagData,
  RemoveLeadTagData,
  BulkLeadData,
} from "@/types";

export type {
  ListLeadsParams,
  CreateLeadPayload,
  UpdateLeadPayload,
  ChangeLeadStatusPayload,
  VoidLeadPayload,
  TransferLeadPayload,
  BulkTransferLeadPayload,
  BulkLeadPayload,
  CreateLeadNotePayload,
  CreateLeadReminderPayload,
  CreateLeadTaskPayload,
  AttachLeadProductPayload,
  AttachLeadTagPayload,
};

// Typed response aliases
export type ListLeadsResponse          = ApiResponse<ListLeadsData>;
export type GetLeadResponse            = ApiResponse<GetLeadData>;
export type CreateLeadResponse         = ApiResponse<CreateLeadData>;
export type UpdateLeadResponse         = ApiResponse<UpdateLeadData>;
export type ChangeLeadStatusResponse   = ApiResponse<ChangeLeadStatusData>;
export type VoidLeadResponse           = ApiResponse<VoidLeadData>;
export type RestoreLeadResponse        = ApiResponse<RestoreLeadData>;
export type DeleteLeadResponse         = ApiResponse<DeleteLeadData>;
export type ListLeadActivitiesResponse = ApiResponse<ListLeadActivitiesData>;
export type ListLeadNotesResponse      = ApiResponse<ListLeadNotesData>;
export type ListLeadRemindersResponse  = ApiResponse<ListLeadRemindersData>;
export type ListLeadTasksResponse      = ApiResponse<ListLeadTasksData>;
export type ListLeadProductsResponse   = ApiResponse<ListLeadProductsData>;
export type ListLeadTagsResponse       = ApiResponse<ListLeadTagsData>;
export type CreateLeadNoteResponse     = ApiResponse<CreateLeadNoteData>;
export type CreateLeadReminderResponse = ApiResponse<CreateLeadReminderData>;
export type CreateLeadTaskResponse     = ApiResponse<CreateLeadTaskData>;
export type AttachLeadProductResponse  = ApiResponse<AttachLeadProductData>;
export type AttachLeadTagResponse      = ApiResponse<AddLeadTagData>;
export type RemoveLeadProductResponse  = ApiResponse<RemoveLeadProductData>;
export type RemoveLeadTagResponse      = ApiResponse<RemoveLeadTagData>;
export type BulkLeadResponse           = ApiResponse<BulkLeadData>;
export type TransferLeadResponse       = ApiResponse<UpdateLeadData>;
export type BulkTransferLeadResponse   = ApiResponse<BulkLeadData>;

export const leadService = {
  // GET /v1/organizations/:orgId/leads?page=1&limit=25
  list: (orgId: string, params?: ListLeadsParams) =>
    api.get<ListLeadsResponse>(API_ENDPOINTS.LEADS.LIST(orgId), { params }),

  // GET /v1/organizations/:orgId/leads/:id
  getById: (orgId: string, id: string) =>
    api.get<GetLeadResponse>(API_ENDPOINTS.LEADS.BY_ID(orgId, id)),

  // POST /v1/organizations/:orgId/leads
  create: (orgId: string, payload: CreateLeadPayload) =>
    api.post<CreateLeadResponse>(API_ENDPOINTS.LEADS.CREATE(orgId), payload),

  // PATCH /v1/organizations/:orgId/leads/:id
  update: (orgId: string, id: string, payload: UpdateLeadPayload) =>
    api.patch<UpdateLeadResponse>(API_ENDPOINTS.LEADS.UPDATE(orgId, id), payload),

  // PATCH /v1/organizations/:orgId/leads/:leadId/status
  updateStatus: (orgId: string, leadId: string, payload: ChangeLeadStatusPayload) =>
    api.patch<ChangeLeadStatusResponse>(API_ENDPOINTS.LEADS.STATUS(orgId, leadId), payload),

  // PATCH /v1/organizations/:orgId/leads/:leadId/void
  void: (orgId: string, leadId: string, payload?: VoidLeadPayload) =>
    api.patch<VoidLeadResponse>(API_ENDPOINTS.LEADS.VOID(orgId, leadId), payload ?? {}),

  // PATCH /v1/organizations/:orgId/leads/:leadId/restore
  restore: (orgId: string, leadId: string) =>
    api.patch<RestoreLeadResponse>(API_ENDPOINTS.LEADS.RESTORE(orgId, leadId), {}),

  // DELETE /v1/organizations/:orgId/leads/:leadId
  delete: (orgId: string, leadId: string) =>
    api.delete<DeleteLeadResponse>(API_ENDPOINTS.LEADS.DELETE(orgId, leadId)),

  // PATCH /v1/organizations/:orgId/leads/:leadId/transfer
  transfer: (orgId: string, leadId: string, payload: TransferLeadPayload) =>
    api.patch<TransferLeadResponse>(API_ENDPOINTS.LEADS.TRANSFER(orgId, leadId), payload),

  // POST /v1/organizations/:orgId/leads/transfer
  bulkTransfer: (orgId: string, payload: BulkTransferLeadPayload) =>
    api.post<BulkTransferLeadResponse>(API_ENDPOINTS.LEADS.BULK_TRANSFER(orgId), payload),

  // GET /v1/organizations/:orgId/leads/:id/activities
  getActivities: (orgId: string, id: string) =>
    api.get<ListLeadActivitiesResponse>(API_ENDPOINTS.LEADS.ACTIVITIES(orgId, id)),

  // GET /v1/organizations/:orgId/leads/:leadId/notes
  listNotes: (orgId: string, leadId: string) =>
    api.get<ListLeadNotesResponse>(API_ENDPOINTS.LEADS.NOTES(orgId, leadId)),

  // GET /v1/organizations/:orgId/leads/:leadId/reminders
  listReminders: (orgId: string, leadId: string) =>
    api.get<ListLeadRemindersResponse>(API_ENDPOINTS.LEADS.REMINDERS(orgId, leadId)),

  // GET /v1/organizations/:orgId/leads/:leadId/tasks
  listTasks: (orgId: string, leadId: string) =>
    api.get<ListLeadTasksResponse>(API_ENDPOINTS.LEADS.TASKS(orgId, leadId)),

  // GET /v1/organizations/:orgId/leads/:leadId/products
  listProducts: (orgId: string, leadId: string) =>
    api.get<ListLeadProductsResponse>(API_ENDPOINTS.LEADS.PRODUCTS(orgId, leadId)),

  // GET /v1/organizations/:orgId/lead/:leadId/tags
  listTags: (orgId: string, leadId: string) =>
    api.get<ListLeadTagsResponse>(API_ENDPOINTS.LEADS.TAGS(orgId, leadId)),

  // POST /v1/organizations/:orgId/leads/:leadId/notes
  createNote: (orgId: string, leadId: string, payload: CreateLeadNotePayload) =>
    api.post<CreateLeadNoteResponse>(API_ENDPOINTS.LEADS.NOTES(orgId, leadId), payload),

  // POST /v1/organizations/:orgId/leads/:leadId/reminders
  createReminder: (orgId: string, leadId: string, payload: CreateLeadReminderPayload) =>
    api.post<CreateLeadReminderResponse>(API_ENDPOINTS.LEADS.REMINDERS(orgId, leadId), payload),

  // POST /v1/organizations/:orgId/leads/:leadId/tasks
  createTask: (orgId: string, leadId: string, payload: CreateLeadTaskPayload) =>
    api.post<CreateLeadTaskResponse>(API_ENDPOINTS.LEADS.TASKS(orgId, leadId), payload),

  // POST /v1/organizations/:orgId/leads/:leadId/products
  attachProduct: (orgId: string, leadId: string, payload: AttachLeadProductPayload) =>
    api.post<AttachLeadProductResponse>(API_ENDPOINTS.LEADS.ADD_PRODUCT(orgId, leadId), payload),

  // DELETE /v1/organizations/:orgId/leads/:leadId/products/:productId
  removeProduct: (orgId: string, leadId: string, productId: string) =>
    api.delete<RemoveLeadProductResponse>(API_ENDPOINTS.LEADS.REMOVE_PRODUCT(orgId, leadId, productId)),

  // POST /v1/organizations/:orgId/lead/:leadId/tags
  attachTag: (orgId: string, leadId: string, payload: AttachLeadTagPayload) =>
    api.post<AttachLeadTagResponse>(API_ENDPOINTS.LEADS.ADD_TAG(orgId, leadId), payload),

  // DELETE /v1/organizations/:orgId/lead/:leadId/tags/:tagId
  removeTag: (orgId: string, leadId: string, tagId: string) =>
    api.delete<RemoveLeadTagResponse>(API_ENDPOINTS.LEADS.REMOVE_TAG(orgId, leadId, tagId)),

  // POST /v1/organizations/:orgId/leads/bulk
  // Supports: assign, add_tag, change_stage, set_reminder, void
  bulk: (orgId: string, payload: BulkLeadPayload) =>
    api.post<BulkLeadResponse>(API_ENDPOINTS.LEADS.BULK(orgId), payload),
};
