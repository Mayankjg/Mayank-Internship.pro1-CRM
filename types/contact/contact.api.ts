import type { PaginationData } from "@/types/common";

/**
 * Shapes of the `data` field inside ApiResponse<T> for contact endpoints.
 */

// ─── Contact entity ───────────────────────────────────────────────────────────

export interface ContactData {
  id:               string;
  organization_id:  string;
  assigned_to:      string | null;       // UUID of assigned user
  assigned_to_name: string | null;       // denormalised — embedded by server
  first_name:       string | null;
  last_name:        string | null;
  full_name:        string | null;              // server-computed first + last
  email:            string | null;
  phone:            string | null;
  mobile:           string | null;
  company:          string | null;
  job_title:        string | null;
  website:          string | null;
  source:           string | null;
  linkedin_url:     string | null;
  address:          string | null;
  address_line1:    string | null;
  address_line2:    string | null;
  city:             string | null;
  state:            string | null;
  postal_code:      string | null;
  country:          string | null;
  country_code:     string | null;
  notes:            string | null;
  meta:             Record<string, unknown> | null;
  is_active:        0 | 1;
  created_at:       string;             // ISO-8601
  updated_at:       string;             // ISO-8601
}

// ─── GET /v1/organizations/:orgId/contacts → data ────────────────────────────

export interface ListContactsData {
  contacts:   ContactData[];
  pagination: PaginationData;
}

// ─── GET /v1/organizations/:orgId/contacts/:id → data ────────────────────────

export interface GetContactData {
  contact: ContactData;
}

// ─── POST /v1/organizations/:orgId/contacts → data ───────────────────────────

export interface CreateContactData {
  contact: ContactData;
}

// ─── PUT /v1/organizations/:orgId/contacts/:id → data ────────────────────────

export interface UpdateContactData {
  contact: ContactData;
}

// ─── DELETE /v1/organizations/:orgId/contacts/:id → data ─────────────────────

export interface DeleteContactData {
  id: string;
}