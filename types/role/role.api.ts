/**
 * Shapes of the `data` field inside ApiResponse<T> for role endpoints.
 */

// ─── Permission item ──────────────────────────────────────────────────────────

export interface RolePermissionData {
  id:          string;
  key:         string;    // e.g. "contacts:read"
  description: string;
}

// ─── Permission metadata (optional enrichment from backend) ───────────────────

export interface PermissionMeta {
  key:         string;
  label:       string;
  description: string;
  dangerous?:  boolean;
  dependsOn?:  string[];
  implies?:    string[];
}

// ─── Permission group (for UI organization) ───────────────────────────────────

export interface PermissionGroupData {
  key:             string;
  label:           string;
  permissions:     string[];          // array of permission keys
  permissionMeta?: PermissionMeta[];  // optional metadata per permission
}

// ─── Role list item ───────────────────────────────────────────────────────────
// Lighter shape — no permissions array, just a count

export interface RoleListItem {
  id:               string;
  name:             string;
  description:      string;
  permission_count: number;
}

// ─── Full role ────────────────────────────────────────────────────────────────
// Returned by GET /roles/:roleId — includes full permissions array

export interface RoleData {
  id:          string;
  name:        string;
  description: string;
  permissions: RolePermissionData[];
}

// ─── GET /v1/organizations/:orgId/roles/permissions → data ───────────────────

export interface ListPermissionsData {
  permissions: RolePermissionData[];
}

// ─── GET /v1/organizations/:orgId/roles → data ───────────────────────────────

export interface ListRolesData {
  roles: RoleListItem[];
}

// ─── GET /v1/organizations/:orgId/roles/:roleId → data ───────────────────────

export interface GetRoleData {
  role: RoleData;
}

// ─── POST /v1/organizations/:orgId/roles → data ──────────────────────────────
// Backend returns full role with permissions array (same as GetRoleData)

export interface CreateRoleData {
  role: RoleData;
}

// ─── PUT /v1/organizations/:orgId/roles/:roleId → data ───────────────────────

export interface UpdateRoleData {
  role: RoleData;
}

// ─── Role comparison data ─────────────────────────────────────────────────────

export interface RoleComparisonData {
  onlyInA: string[];
  onlyInB: string[];
  shared:  string[];
}