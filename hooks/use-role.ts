import { useQuery } from "@tanstack/react-query";
import { roleService } from "@/services/role-service";

/* =========================
   Query Keys
========================= */

export const roleKeys = {
  all:         (orgId: string) => ["roles", orgId] as const,
  list:        (orgId: string) => ["roles", orgId, "list"] as const,
  detail:      (orgId: string, roleId: string) => ["roles", orgId, roleId] as const,
  permissions: (orgId: string) => ["roles", orgId, "permissions"] as const,
};

/* =========================
   useRoles
   GET /v1/organizations/:orgId/roles
   Returns flat list of roles (id, name, description, permission_count).
========================= */

export function useRoles(orgId: string) {
  return useQuery({
    queryKey: roleKeys.list(orgId),
    queryFn:  () => roleService.getRoles(orgId).then((res) => res.data),
    select:   (response) => response.data?.roles ?? [],
    enabled:  !!orgId,
  });
}

/* =========================
   useRole
   GET /v1/organizations/:orgId/roles/:roleId
   Returns a single role with its full permissions array.
========================= */

export function useRole(orgId: string, roleId: string) {
  return useQuery({
    queryKey: roleKeys.detail(orgId, roleId),
    queryFn:  () => roleService.getRoleById(orgId, roleId).then((res) => res.data),
    select:   (response) => response.data?.role ?? null,
    enabled:  !!orgId && !!roleId,
  });
}

/* =========================
   usePermissions
   GET /v1/organizations/:orgId/roles/permissions
   Returns all available permissions in the system.
========================= */

export function usePermissions(orgId: string) {
  return useQuery({
    queryKey: roleKeys.permissions(orgId),
    queryFn:  () => roleService.getPermissions(orgId).then((res) => res.data),
    select:   (response) => response.data?.permissions ?? [],
    enabled:  !!orgId,
  });
}