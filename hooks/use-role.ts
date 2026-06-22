import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ZodError, type ZodType } from "zod";
import { toast } from "sonner";
import { roleService, type CreateRolePayload, type UpdateRolePayload } from "@/services/role-service";
import { createRolePayloadSchema, updateRolePayloadSchema } from "@/types";
import { getUserFriendlyError } from "@/lib/errors";

export type { CreateRolePayload, UpdateRolePayload };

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

function formatZodError(error: ZodError): string {
  const issue = error.issues[0];
  if (!issue) return "Invalid role payload";

  const path = issue.path.length > 0 ? `${issue.path.join(".")}: ` : "";
  return `${path}${issue.message}`;
}

function validateRolePayload<T>(schema: ZodType<T>, payload: unknown): T {
  try {
    return schema.parse(payload);
  } catch (error) {
    if (error instanceof ZodError) {
      throw toApiError(formatZodError(error), "Invalid role payload");
    }
    throw error;
  }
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
      const parsedPayload = validateRolePayload(createRolePayloadSchema, payload);
      const res = await roleService.create(orgId, parsedPayload);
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
    mutationFn: async (payload: UpdateRolePayload) => {
      const parsedPayload = validateRolePayload(updateRolePayloadSchema, payload);
      const res = await roleService.update(orgId, roleId, parsedPayload);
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