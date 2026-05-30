import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  CreateOrgPayload,
  CreateOrgData,
  ListOrgsData,
  GetOrgData,
} from "@/types";

// Re-export payloads so hooks import from the service layer only
export type { CreateOrgPayload };

// Typed response aliases
export type CreateOrgResponse = ApiResponse<CreateOrgData>;
export type ListOrgsResponse  = ApiResponse<ListOrgsData>;
export type GetOrgResponse    = ApiResponse<GetOrgData>;

export const orgService = {
  // POST /v1/organizations/
  create: (payload: CreateOrgPayload) =>
    api.post<CreateOrgResponse>(API_ENDPOINTS.ORGANIZATIONS.CREATE, payload),

  // GET /v1/organizations/mine
  getMyOrganizations: () =>
    api.get<ListOrgsResponse>(API_ENDPOINTS.ORGANIZATIONS.MINE),

  // GET /v1/organizations/:id
  getById: (id: string) =>
    api.get<GetOrgResponse>(API_ENDPOINTS.ORGANIZATIONS.BY_ID(id)),

  // join moved to invite-service — joinByCode and joinByEmail
};