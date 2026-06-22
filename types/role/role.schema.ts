import { z } from "zod";
import { ROLE_TYPE, SYSTEM_ROLE_KEYS } from "./role.constants";

export const roleTypeSchema = z.nativeEnum(ROLE_TYPE);
export const systemRoleKeySchema = z.nativeEnum(SYSTEM_ROLE_KEYS);

export const rolePermissionKeySchema = z.string().trim().min(1, "Permission is required");
export const roleNameSchema = z
  .string()
  .trim()
  .min(1, "Role name is required")
  .regex(/^[a-z0-9_-]+$/, "Role name may only contain lowercase letters, numbers, hyphens, and underscores.");

export const createRolePayloadSchema = z.object({
  name: roleNameSchema,
  description: z.string().trim().optional(),
  permissions: z.array(rolePermissionKeySchema),
});

export const updateRolePayloadSchema = createRolePayloadSchema;

export const roleFormSchema = z.object({
  name: roleNameSchema,
  description: z.string(),
  permissions: z.array(rolePermissionKeySchema),
});

export type RoleFormValues = z.infer<typeof roleFormSchema>;
