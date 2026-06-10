import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  ListRemindersParams,
  CreateReminderPayload,
  UpdateReminderPayload,
  ListRemindersData,
  GetReminderData,
  CreateReminderData,
  UpdateReminderData,
  MarkReminderDoneData,
  ReopenReminderData,
  DeleteReminderData,
} from "@/types";

export type { ListRemindersParams, CreateReminderPayload, UpdateReminderPayload };

// Typed response aliases
export type ListRemindersResponse    = ApiResponse<ListRemindersData>;
export type GetReminderResponse      = ApiResponse<GetReminderData>;
export type CreateReminderResponse   = ApiResponse<CreateReminderData>;
export type UpdateReminderResponse   = ApiResponse<UpdateReminderData>;
export type MarkReminderDoneResponse = ApiResponse<MarkReminderDoneData>;
export type ReopenReminderResponse   = ApiResponse<ReopenReminderData>;
export type DeleteReminderResponse   = ApiResponse<DeleteReminderData>;

export const reminderService = {
  // GET /v1/organizations/:orgId/reminders
  // res.data → { success, data: { reminders[] } }
  list: (orgId: string, params?: ListRemindersParams) =>
    api.get<ListRemindersResponse>(API_ENDPOINTS.REMINDERS.LIST(orgId), { params }),

  // GET /v1/organizations/:orgId/leads/:leadId/reminders
  // res.data → { success, data: { reminders[] } }
  listByLead: (orgId: string, leadId: string, params?: ListRemindersParams) =>
    api.get<ListRemindersResponse>(API_ENDPOINTS.REMINDERS.BY_LEAD(orgId, leadId), { params }),

  // GET /v1/organizations/:orgId/reminders/:reminderId
  // res.data → { success, data: { reminder } }
  getById: (orgId: string, reminderId: string) =>
    api.get<GetReminderResponse>(API_ENDPOINTS.REMINDERS.BY_ID(orgId, reminderId)),

  // POST /v1/organizations/:orgId/reminders
  // res.data → { success, message, data: { reminder } }
  create: (orgId: string, payload: CreateReminderPayload) =>
    api.post<CreateReminderResponse>(API_ENDPOINTS.REMINDERS.CREATE(orgId), payload),

  // POST /v1/organizations/:orgId/leads/:leadId/reminders
  // res.data → { success, message, data: { reminder } }
  createForLead: (orgId: string, leadId: string, payload: Omit<CreateReminderPayload, 'lead_id'>) =>
    api.post<CreateReminderResponse>(API_ENDPOINTS.REMINDERS.BY_LEAD(orgId, leadId), payload),

  // PATCH /v1/organizations/:orgId/reminders/:reminderId
  // res.data → { success, message, data: { reminder } }
  // Note: status changes go through markDone / reopen — not this method
  update: (orgId: string, reminderId: string, payload: UpdateReminderPayload) =>
    api.patch<UpdateReminderResponse>(
      API_ENDPOINTS.REMINDERS.UPDATE(orgId, reminderId),
      payload
    ),

  // PATCH /v1/organizations/:orgId/reminders/:reminderId/done
  // No request body — marks reminder as completed
  markDone: (orgId: string, reminderId: string) =>
    api.patch<MarkReminderDoneResponse>(
      API_ENDPOINTS.REMINDERS.MARK_DONE(orgId, reminderId)
    ),

  // PATCH /v1/organizations/:orgId/reminders/:reminderId/reopen
  // No request body — reopens a completed reminder
  reopen: (orgId: string, reminderId: string) =>
    api.patch<ReopenReminderResponse>(
      API_ENDPOINTS.REMINDERS.REOPEN(orgId, reminderId)
    ),

  // DELETE /v1/organizations/:orgId/reminders/:reminderId
  delete: (orgId: string, reminderId: string) =>
    api.delete<DeleteReminderResponse>(
      API_ENDPOINTS.REMINDERS.DELETE(orgId, reminderId)
    ),
};