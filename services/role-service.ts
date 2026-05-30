import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  GetPermissionsData,
  GetRolesData,
  GetRoleData,
} from "@/types";

// Typed response aliases
export type GetPermissionsResponse = ApiResponse<GetPermissionsData>;
export type GetRolesResponse       = ApiResponse<GetRolesData>;
export type GetRoleResponse        = ApiResponse<GetRoleData>;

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
};