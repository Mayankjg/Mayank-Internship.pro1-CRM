import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  CreateContactPayload,
  ListContactsData,
  CreateContactData,
  GetContactData,
} from "@/types";

export type { CreateContactPayload };

// Update payload type (partial of create payload)
export type UpdateContactPayload = Partial<CreateContactPayload>;

// Typed response aliases
export type ListContactsResponse  = ApiResponse<ListContactsData>;
export type CreateContactResponse = ApiResponse<CreateContactData>;
export type GetContactResponse    = ApiResponse<GetContactData>;
export type UpdateContactResponse = ApiResponse<CreateContactData>; // Same shape as create
export type DeleteContactResponse = ApiResponse<{ message: string }>;

export const contactService = {
  // GET /v1/organizations/:orgId/contacts
  // res.data → { success, message, data: { contacts[], pagination } }
  list: (orgId: string) =>
    api.get<ListContactsResponse>(API_ENDPOINTS.CONTACTS.LIST(orgId)),

  // POST /v1/organizations/:orgId/contacts
  // res.data → { success, message, data: { contact } }
  create: (orgId: string, payload: CreateContactPayload) =>
    api.post<CreateContactResponse>(API_ENDPOINTS.CONTACTS.CREATE(orgId), payload),

  // GET /v1/organizations/:orgId/contacts/:id
  // res.data → { success, message, data: { contact } }
  getById: (orgId: string, id: string) =>
    api.get<GetContactResponse>(API_ENDPOINTS.CONTACTS.BY_ID(orgId, id)),

  // PUT /v1/organizations/:orgId/contacts/:id
  // res.data → { success, message, data: { contact } }
  update: (orgId: string, id: string, payload: UpdateContactPayload) =>
    api.put<UpdateContactResponse>(API_ENDPOINTS.CONTACTS.BY_ID(orgId, id), payload),

  // DELETE /v1/organizations/:orgId/contacts/:id
  // res.data → { success, message }
  delete: (orgId: string, id: string) =>
    api.delete<DeleteContactResponse>(API_ENDPOINTS.CONTACTS.BY_ID(orgId, id)),
};