import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  CreateOrgPayload,
  JoinOrgPayload,
  CreateOrgData,
  JoinOrgData,
  MyOrgData,
} from "@/types";

// Re-export payloads so hooks import from the service layer only
export type { CreateOrgPayload, JoinOrgPayload };

// Typed response aliases
export type CreateOrgResponse = ApiResponse<CreateOrgData>;
export type JoinOrgResponse   = ApiResponse<JoinOrgData>;
export type MyOrgResponse     = ApiResponse<MyOrgData>;

export const orgService = {
  // POST /v1/organizations/
  // Creates a new organization
  // res.data → { success, message, data: { organization } }
  create: (payload: CreateOrgPayload) =>
    api.post<CreateOrgResponse>(API_ENDPOINTS.ORGANIZATIONS.CREATE, payload),

  // POST /v1/org/join (keeping old endpoint for join)
  // Join via invitation token (inv_...) or invite code
  // res.data → { success, message, data: { organization, membership } }
  join: (payload: JoinOrgPayload) =>
    api.post<JoinOrgResponse>("/api/v1/org/join", payload),

  // GET /v1/organizations/mine
  // Returns the current user's organizations
  getMyOrganizations: () =>
    api.get<MyOrgResponse>(API_ENDPOINTS.ORGANIZATIONS.MINE),

  // GET /v1/organizations/:id
  // Returns a specific organization by ID
  getById: (id: string) =>
    api.get<ApiResponse<any>>(API_ENDPOINTS.ORGANIZATIONS.BY_ID(id)),
};