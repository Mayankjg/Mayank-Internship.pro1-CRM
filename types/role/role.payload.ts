/**
 * Request payload types for Role endpoints.
 */

// ─── POST /v1/organizations/:orgId/roles ─────────────────────────────────────

export interface CreateRolePayload {
  name:         string;
  description?: string;
  permissions:  string[];   // array of permission keys e.g. ["contacts:read", "leads:read"]
}

export type UpdateRolePayload = CreateRolePayload;
