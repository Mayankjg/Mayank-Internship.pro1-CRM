/**
 * Request payload types for Contact endpoints.
 */

// ─── POST /v1/organizations/:orgId/contacts ───────────────────────────────────
// full_name and assigned_to_name are NOT sent — computed/embedded by server

export interface CreateContactPayload {
  first_name:    string;
  last_name:     string;
  email?:        string;
  phone?:        string;
  mobile?:       string;
  company?:      string;
  job_title?:    string;
  website?:      string;
  source?:       string;
  linkedin_url?: string;
  address?:      string;
  notes?:        string;
  meta?:         Record<string, unknown>;
  assigned_to?:  string;    // UUID of user to assign
  is_active?:    boolean;   // sent as boolean; server stores as 0 | 1
}