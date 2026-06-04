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
  ListLeadsData,
  GetLeadData,
  CreateLeadData,
  UpdateLeadData,
  ListLeadActivitiesData,
  CreateLeadNoteData,
  CreateLeadReminderData,
  CreateLeadTaskData,
} from "@/types";

export type {
  ListLeadsParams,
  CreateLeadPayload,
  UpdateLeadPayload,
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
export type ListLeadActivitiesResponse = ApiResponse<ListLeadActivitiesData>;
export type CreateLeadNoteResponse     = ApiResponse<CreateLeadNoteData>;
export type CreateLeadReminderResponse = ApiResponse<CreateLeadReminderData>;
export type CreateLeadTaskResponse     = ApiResponse<CreateLeadTaskData>;
export type AttachLeadProductResponse  = ApiResponse<GetLeadData>; // Returns updated lead
export type AttachLeadTagResponse      = ApiResponse<GetLeadData>; // Returns updated lead

export const leadService = {
  // GET /v1/organizations/:orgId/leads?page=1&limit=20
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
    api.patch<UpdateLeadResponse>(API_ENDPOINTS.LEADS.BY_ID(orgId, id), payload),

  // GET /v1/organizations/:orgId/leads/:id/activities
  getActivities: (orgId: string, id: string) =>
    api.get<ListLeadActivitiesResponse>(API_ENDPOINTS.LEADS.ACTIVITIES(orgId, id)),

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
    api.post<AttachLeadProductResponse>(API_ENDPOINTS.LEADS.PRODUCTS(orgId, leadId), payload),

  // POST /v1/organizations/:orgId/leads/:leadId/tags
  attachTag: (orgId: string, leadId: string, payload: AttachLeadTagPayload) =>
    api.post<AttachLeadTagResponse>(API_ENDPOINTS.LEADS.TAGS(orgId, leadId), payload),
};