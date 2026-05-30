/**
 * Shapes of the `data` field inside ApiResponse<T> for role endpoints.
 */

// ─── Permission entity ────────────────────────────────────────────────────────

export interface PermissionData {
  id:            string;
  permissionKey: string;
  description:   string | null;
}

// ─── RolePermission join entity ───────────────────────────────────────────────

export interface RolePermissionData {
  roleId:       string;
  permissionId: string;
  permission:   PermissionData;
}

// ─── Role entity ──────────────────────────────────────────────────────────────

export interface RoleData {
  id:             string;
  organizationId: string | null;
  name:           string;
  description:    string | null;
  isSystem:       boolean;
  templateKey:    string | null;
  createdAt:      string;
  permissions:    RolePermissionData[];
  _count:         { memberships: number };
}

// ─── Permission metadata (for grouped permissions) ────────────────────────────

export interface PermissionMeta {
  key:         string;
  label:       string;
  description: string;
  dangerous:   boolean;
  internal:    boolean;
  dependsOn:   string[];
  implies:     string[];
}

// ─── Permission group ─────────────────────────────────────────────────────────

export interface PermissionGroupData {
  key:            string;
  label:          string;
  permissions:    string[];
  permissionMeta?: PermissionMeta[];
}

// ─── Role comparison result ───────────────────────────────────────────────────

export interface RoleComparisonData {
  onlyInA: string[];
  onlyInB: string[];
  shared:  string[];
}

// ─── GET /v1/organizations/:orgId/roles → data ────────────────────────────────

export interface ListRolesData {
  roles: RoleData[];
}

// ─── GET /v1/organizations/:orgId/roles/:id → data ────────────────────────────

export interface GetRoleData {
  role: RoleData;
}

// ─── POST /v1/organizations/:orgId/roles → data ───────────────────────────────

export interface CreateRoleData {
  role: RoleData;
}

// ─── GET /v1/organizations/:orgId/roles/permissions?grouped=true → data ───────

export interface ListPermissionGroupsData {
  groups: PermissionGroupData[];
}

// ─── GET /v1/organizations/:orgId/roles/compare → data ────────────────────────

export interface CompareRolesData {
  comparison: RoleComparisonData;
}

// ─── POST /v1/organizations/:orgId/roles/repair → data ────────────────────────

export interface RepairRoleData {
  roleId:   string;
  roleName: string;
  added:    string[];
}

export interface RepairRolesData {
  repairs: RepairRoleData[];
}
