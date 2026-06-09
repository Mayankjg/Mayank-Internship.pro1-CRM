import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  ListContactsParams,
  CreateContactPayload,
  UpdateContactPayload,
  ListContactsData,
  GetContactData,
  CreateContactData,
  UpdateContactData,
  DeleteContactData,
} from "@/types";

// Re-export payloads so hooks import from the service layer only
export type { ListContactsParams, CreateContactPayload, UpdateContactPayload };

// Typed response aliases
export type ListContactsResponse   = ApiResponse<ListContactsData>;
export type GetContactResponse     = ApiResponse<GetContactData>;
export type CreateContactResponse  = ApiResponse<CreateContactData>;
export type UpdateContactResponse  = ApiResponse<UpdateContactData>;
export type DeleteContactResponse  = ApiResponse<DeleteContactData>;

export const contactService = {
  // GET /v1/organizations/:orgId/contacts
  // res.data → { success, data: { contacts[], pagination } }
  list: (orgId: string, params?: ListContactsParams) =>
    api.get<ListContactsResponse>(API_ENDPOINTS.CONTACTS.LIST(orgId), { params }),

  // GET /v1/organizations/:orgId/contacts/:id
  getById: (orgId: string, id: string) =>
    api.get<GetContactResponse>(API_ENDPOINTS.CONTACTS.BY_ID(orgId, id)),

  // POST /v1/organizations/:orgId/contacts
  create: (orgId: string, payload: CreateContactPayload) =>
    api.post<CreateContactResponse>(API_ENDPOINTS.CONTACTS.CREATE(orgId), payload),

  // PATCH /v1/organizations/:orgId/contacts/:id
  update: (orgId: string, id: string, payload: UpdateContactPayload) =>
    api.patch<UpdateContactResponse>(API_ENDPOINTS.CONTACTS.UPDATE(orgId, id), payload),

  // DELETE /v1/organizations/:orgId/contacts/:id
  delete: (orgId: string, id: string) =>
    api.delete<DeleteContactResponse>(API_ENDPOINTS.CONTACTS.DELETE(orgId, id)),
};