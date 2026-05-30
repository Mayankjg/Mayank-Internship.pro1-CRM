import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  ListRolesData,
  GetRoleData,
  CreateRoleData,
  ListPermissionGroupsData,
  CompareRolesData,
  RepairRolesData,
  CreateRolePayload,
  UpdateRolePayload,
  SetPermissionsPayload,
  CloneRolePayload,
} from "@/types";

// Typed response aliases
export type ListRolesResponse           = ApiResponse<ListRolesData>;
export type GetRoleResponse             = ApiResponse<GetRoleData>;
export type CreateRoleResponse          = ApiResponse<CreateRoleData>;
export type UpdateRoleResponse          = ApiResponse<CreateRoleData>;
export type ListPermissionGroupsResponse = ApiResponse<ListPermissionGroupsData>;
export type CompareRolesResponse        = ApiResponse<CompareRolesData>;
export type RepairRolesResponse         = ApiResponse<RepairRolesData>;

export const roleService = {
  // GET /v1/organizations/:orgId/roles
  // res.data → { success, message, data: { roles[] } }
  list: (orgId: string) =>
    api.get<ListRolesResponse>(API_ENDPOINTS.ROLES.LIST(orgId)),

  // GET /v1/organizations/:orgId/roles/:id
  // res.data → { success, message, data: { role } }
  getById: (orgId: string, id: string) =>
    api.get<GetRoleResponse>(API_ENDPOINTS.ROLES.BY_ID(orgId, id)),

  // POST /v1/organizations/:orgId/roles
  // res.data → { success, message, data: { role } }
  create: (orgId: string, payload: CreateRolePayload) =>
    api.post<CreateRoleResponse>(API_ENDPOINTS.ROLES.CREATE(orgId), payload),

  // PATCH /v1/organizations/:orgId/roles/:id
  // res.data → { success, message, data: { role } }
  update: (orgId: string, id: string, payload: UpdateRolePayload) =>
    api.patch<UpdateRoleResponse>(API_ENDPOINTS.ROLES.UPDATE(orgId, id), payload),

  // DELETE /v1/organizations/:orgId/roles/:id
  delete: (orgId: string, id: string) =>
    api.delete(API_ENDPOINTS.ROLES.DELETE(orgId, id)),

  // PUT /v1/organizations/:orgId/roles/:id/permissions
  // res.data → { success, message, data: { role } }
  setPermissions: (orgId: string, id: string, payload: SetPermissionsPayload) =>
    api.put<UpdateRoleResponse>(API_ENDPOINTS.ROLES.PERMISSIONS(orgId, id), payload),

  // POST /v1/organizations/:orgId/roles/:id/clone
  // res.data → { success, message, data: { role } }
  clone: (orgId: string, id: string, payload: CloneRolePayload) =>
    api.post<CreateRoleResponse>(API_ENDPOINTS.ROLES.CLONE(orgId, id), payload),

  // POST /v1/organizations/:orgId/roles/provision
  // res.data → { success, message, data: { roles[] } }
  provision: (orgId: string) =>
    api.post<ListRolesResponse>(API_ENDPOINTS.ROLES.PROVISION(orgId)),

  // GET /v1/organizations/:orgId/roles/compare?a=:idA&b=:idB
  // res.data → { success, message, data: { comparison } }
  compare: (orgId: string, idA: string, idB: string) =>
    api.get<CompareRolesResponse>(API_ENDPOINTS.ROLES.COMPARE(orgId), {
      params: { a: idA, b: idB },
    }),

  // GET /v1/organizations/:orgId/roles/permissions?grouped=true
  // res.data → { success, message, data: { groups[] } }
  getPermissionGroups: (orgId: string) =>
    api.get<ListPermissionGroupsResponse>(API_ENDPOINTS.ROLES.GET_PERMISSIONS(orgId), {
      params: { grouped: "true" },
    }),

  // POST /v1/organizations/:orgId/roles/repair
  // res.data → { success, message, data: { repairs[] } }
  repair: (orgId: string) =>
    api.post<RepairRolesResponse>(API_ENDPOINTS.ROLES.REPAIR(orgId)),
};
