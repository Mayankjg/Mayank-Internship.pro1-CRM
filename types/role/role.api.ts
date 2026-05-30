/**
 * Shapes of the `data` field inside ApiResponse<T> for role endpoints.
 */

// ─── Permission entity ────────────────────────────────────────────────────────

export interface PermissionData {
  id:          string;
  key:         string;        // e.g. "contacts:read", "team:invite"
  description: string;
}

// ─── Role entity (list item) ──────────────────────────────────────────────────

export interface RoleData {
  id:               string;
  name:             string;
  description:      string | null;
  permission_count: number;
}

// ─── Role detail (single fetch — includes full permissions array) ─────────────

export interface RoleDetailData {
  id:          string;
  name:        string;
  description: string | null;
  permissions: PermissionData[];
}

// ─── GET /organizations/:orgId/roles/permissions → data ──────────────────────

export interface GetPermissionsData {
  permissions: PermissionData[];
}

// ─── GET /organizations/:orgId/roles → data ───────────────────────────────────

export interface GetRolesData {
  roles: RoleData[];
}

// ─── GET /organizations/:orgId/roles/:roleId → data ──────────────────────────

export interface GetRoleData {
  role: RoleDetailData;
}

// ─── Permission group (used by the permission editor UI) ─────────────────────
// Built client-side by grouping PermissionData[] from the API

export interface PermissionMeta {
  key:         string;
  label:       string;
  description: string;
  dangerous:   boolean;
  internal:    boolean;
  dependsOn:   string[];
  implies:     string[];
}

export interface PermissionGroupData {
  key:             string;
  label:           string;
  permissions:     string[];       // permission keys in this group
  permissionMeta?: PermissionMeta[];
}

// ─── Role comparison result ───────────────────────────────────────────────────

export interface RoleComparisonData {
  onlyInA: string[];
  onlyInB: string[];
  shared:  string[];
}
