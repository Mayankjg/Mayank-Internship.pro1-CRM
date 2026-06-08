import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { roleService, type CreateRolePayload } from "@/services/role-service";
import { getUserFriendlyError } from "@/lib/errors";

export type { CreateRolePayload };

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
   Shared error helper
========================= */

function toApiError(message: string | undefined, fallback: string): Error {
  const error = new Error(message ?? fallback) as Error & {
    response: { status: number; data: { success: false; message: string } };
  };
  error.response = {
    status: 400,
    data: { success: false, message: message ?? fallback },
  };
  return error;
}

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

/* =========================
   useCreateRole
   POST /v1/organizations/:orgId/roles
========================= */

export function useCreateRole(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: CreateRolePayload) => {
      const res = await roleService.create(orgId, payload);
      if (!res.data.success) throw toApiError(res.data.message, "Failed to create role");
      return res.data;
    },

    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: roleKeys.list(orgId) });
      toast.success(response.message ?? "Role created successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "createRole"));
    },
  });

  return { ...mutation, isCreating: mutation.isPending };
}

/* =========================
   useUpdateRole
   PUT /v1/organizations/:orgId/roles/:roleId
========================= */

export function useUpdateRole(orgId: string, roleId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: CreateRolePayload) => {
      const res = await roleService.update(orgId, roleId, payload);
      if (!res.data.success) throw toApiError(res.data.message, "Failed to update role");
      return res.data;
    },

    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: roleKeys.list(orgId) });
      queryClient.invalidateQueries({ queryKey: roleKeys.detail(orgId, roleId) });
      toast.success(response.message ?? "Role updated successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "updateRole"));
    },
  });

  return { ...mutation, isUpdating: mutation.isPending };
}

/* =========================
   useDeleteRole
   DELETE /v1/organizations/:orgId/roles/:roleId
========================= */

export function useDeleteRole(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (roleId: string) => {
      const res = await roleService.delete(orgId, roleId);
      if (!res.data.success) throw toApiError(res.data.message, "Failed to delete role");
      return res.data;
    },

    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: roleKeys.all(orgId) });
      toast.success(response.message ?? "Role deleted successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "deleteRole"));
    },
  });

  return { ...mutation, isDeleting: mutation.isPending };
}