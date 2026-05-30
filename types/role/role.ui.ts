import type { RoleData, PermissionGroupData, RoleComparisonData } from "./role.api";

/**
 * UI-layer role — what components and stores work with.
 */
export interface UIRole {
  id:             string;
  organizationId: string | null;
  name:           string;
  description:    string | null;
  isSystem:       boolean;
  templateKey:    string | null;
  createdAt:      string;
  permissions:    string[];       // flattened permission keys
  memberCount:    number;
}

/** Map RoleData (from API) → UIRole */
export function toUIRole(role: RoleData): UIRole {
  return {
    id:             role.id,
    organizationId: role.organizationId,
    name:           role.name,
    description:    role.description,
    isSystem:       role.isSystem,
    templateKey:    role.templateKey,
    createdAt:      role.createdAt,
    permissions:    role.permissions.map((rp) => rp.permission.permissionKey),
    memberCount:    role._count.memberships,
  };
}

/** Map array of RoleData → array of UIRole */
export function toUIRoles(roles: RoleData[]): UIRole[] {
  return roles.map(toUIRole);
}

// Re-export for convenience
export type { PermissionGroupData, RoleComparisonData };
