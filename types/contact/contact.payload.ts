/**
 * Request payload types for Contact endpoints.
 */

// ─── Query params for GET /contacts ──────────────────────────────────────────

export interface ListContactsParams {
  page?:        number;
  limit?:       number;
  search?:      string;
  is_active?:   boolean;
  source?:      string;
  sort_by?:     string;        // e.g. "name" | "email" | "company" | "created_at"
  sort_order?:  "asc" | "desc";
}

// ─── POST /v1/organizations/:orgId/contacts ───────────────────────────────────
// full_name and assigned_to_name are NOT sent — computed/embedded by server

export interface CreateContactPayload {
  first_name:    string;
  last_name:     string;
  email?:        string | null;
  phone?:        string | null;
  mobile?:       string | null;
  company?:      string | null;
  job_title?:    string | null;
  website?:      string | null;
  source?:       string | null;
  linkedin_url?: string | null;
  address?:      string | null;
  notes?:        string | null;
  meta?:         Record<string, unknown> | null;
  assigned_to?:  string | null;   // UUID of user to assign; null to unassign
  is_active?:    boolean;         // sent as boolean; server stores as 0 | 1
}

// ─── PUT /v1/organizations/:orgId/contacts/:id ────────────────────────────────
// All fields are optional — send only what you want to change.

export interface UpdateContactPayload extends Partial<CreateContactPayload> {}