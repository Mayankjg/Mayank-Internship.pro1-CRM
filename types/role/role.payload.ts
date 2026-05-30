/**
 * Request payload types for Role endpoints.
 */

// ─── POST /v1/organizations/:orgId/roles ──────────────────────────────────────

export interface CreateRolePayload {
  name:            string;
  description?:    string;
  permissionKeys?: string[];
}

// ─── PATCH /v1/organizations/:orgId/roles/:id ─────────────────────────────────

export interface UpdateRolePayload {
  name?:        string;
  description?: string;
}

// ─── PUT /v1/organizations/:orgId/roles/:id/permissions ───────────────────────

export interface SetPermissionsPayload {
  permissionKeys: string[];
}

// ─── POST /v1/organizations/:orgId/roles/:id/clone ────────────────────────────

export interface CloneRolePayload {
  name:         string;
  description?: string;
}
