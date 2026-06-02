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
    organizationId: null,  // Not available in RoleData
    name:           role.name,
    description:    role.description,
    isSystem:       false,  // Not available in RoleData
    templateKey:    null,   // Not available in RoleData
    createdAt:      new Date().toISOString(),  // Not available in RoleData
    permissions:    [],     // Not available in RoleData, use RoleDetailData for full permissions
    memberCount:    0,      // Not available in RoleData
  };
}

/** Map array of RoleData → array of UIRole */
export function toUIRoles(roles: RoleData[]): UIRole[] {
  return roles.map(toUIRole);
}

// Re-export for convenience
export type { PermissionGroupData, RoleComparisonData };
