import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  CreateOrgPayload,
  JoinOrgPayload,
  CreateOrgData,
  JoinOrgData,
  ListOrgsData,
  GetOrgData,
} from "@/types";

// Re-export payloads so hooks import from the service layer only
export type { CreateOrgPayload, JoinOrgPayload };

// Typed response aliases
export type CreateOrgResponse   = ApiResponse<CreateOrgData>;
export type JoinOrgResponse     = ApiResponse<JoinOrgData>;
export type ListOrgsResponse    = ApiResponse<ListOrgsData>;
export type GetOrgResponse      = ApiResponse<GetOrgData>;

export const orgService = {
  // POST /v1/organizations/
  // res.data → { success, message, data: { organization } }
  create: (payload: CreateOrgPayload) =>
    api.post<CreateOrgResponse>(API_ENDPOINTS.ORGANIZATIONS.CREATE, payload),

  // POST /v1/org/join
  // Join via invitation token (inv_...) or invite code
  // res.data → { success, message, data: { organization, membership } }
  join: (payload: JoinOrgPayload) =>
    api.post<JoinOrgResponse>("/api/v1/org/join", payload),

  // GET /v1/organizations/mine
  // res.data → { success, message, data: { organizations: OrgListItem[] } }
  getMyOrganizations: () =>
    api.get<ListOrgsResponse>(API_ENDPOINTS.ORGANIZATIONS.MINE),

  // GET /v1/organizations/:id
  // res.data → { success, message, data: { organization } }
  getById: (id: string) =>
    api.get<GetOrgResponse>(API_ENDPOINTS.ORGANIZATIONS.BY_ID(id)),
};