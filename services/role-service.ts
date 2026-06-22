import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  ListPermissionsData,
  ListRolesData,
  GetRoleData,
  CreateRoleData,
  UpdateRoleData,
  CreateRolePayload,
  UpdateRolePayload,
} from "@/types";

// Typed response aliases
export type GetPermissionsResponse = ApiResponse<ListPermissionsData>;
export type GetRolesResponse       = ApiResponse<ListRolesData>;
export type GetRoleResponse        = ApiResponse<GetRoleData>;
export type CreateRoleResponse     = ApiResponse<CreateRoleData>;
export type UpdateRoleResponse     = ApiResponse<UpdateRoleData>;
export type DeleteRoleResponse     = ApiResponse<{ role_id: string }>;

export type { CreateRolePayload, UpdateRolePayload };

export const roleService = {
  // GET /v1/organizations/:orgId/roles/permissions
  // res.data → { success, data: { permissions: [...] } }
  getPermissions: (orgId: string) =>
    api.get<GetPermissionsResponse>(API_ENDPOINTS.ROLES.PERMISSIONS(orgId)),

  // GET /v1/organizations/:orgId/roles
  // res.data → { success, message, data: { roles: [...] } }
  getRoles: (orgId: string) =>
    api.get<GetRolesResponse>(API_ENDPOINTS.ROLES.LIST(orgId)),

  // GET /v1/organizations/:orgId/roles/:roleId
  // res.data → { success, message, data: { role: { ...permissions } } }
  getRoleById: (orgId: string, roleId: string) =>
    api.get<GetRoleResponse>(API_ENDPOINTS.ROLES.BY_ID(orgId, roleId)),

  // POST /v1/organizations/:orgId/roles
  // res.data → { success, message, data: { role: { ...permissions } } }
  create: (orgId: string, payload: CreateRolePayload) =>
    api.post<CreateRoleResponse>(API_ENDPOINTS.ROLES.CREATE(orgId), payload),

  // PUT /v1/organizations/:orgId/roles/:roleId
  // res.data → { success, message, data: { role: { ...permissions } } }
  update: (orgId: string, roleId: string, payload: UpdateRolePayload) =>
    api.put<UpdateRoleResponse>(API_ENDPOINTS.ROLES.UPDATE(orgId, roleId), payload),

  // DELETE /v1/organizations/:orgId/roles/:roleId
  // res.data → { success, message, data: { role_id } }
  delete: (orgId: string, roleId: string) =>
    api.delete<DeleteRoleResponse>(API_ENDPOINTS.ROLES.BY_ID(orgId, roleId)),
};