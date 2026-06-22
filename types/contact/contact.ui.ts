import type { ContactData } from "./contact.api";

/**
 * UI-layer contact — what components and stores work with after normalisation.
 */
export interface UIContact {
  id:               string;
  organization_id:  string;
  assigned_to:      string | null;
  assigned_to_name: string | null;
  first_name:       string;
  last_name:        string;
  full_name:        string;
  email:            string | null;
  phone:            string | null;
  mobile:           string | null;
  company:          string | null;
  job_title:        string | null;
  website:          string | null;
  source:           string | null;
  linkedin_url:     string | null;
  address:          string | null;
  notes:            string | null;
  meta:             Record<string, unknown> | null;
  is_active:        boolean;    
  created_at:       string;    
  updated_at:       string;    
}

/** Map ContactData → UIContact */
export function toUIContact(contact: ContactData): UIContact {
  return {
    id:               contact.id,
    organization_id:  contact.organization_id,
    assigned_to:      contact.assigned_to,
    assigned_to_name: contact.assigned_to_name,
    first_name:       contact.first_name,
    last_name:        contact.last_name,
    full_name:        contact.full_name,
    email:            contact.email,
    phone:            contact.phone,
    mobile:           contact.mobile,
    company:          contact.company,
    job_title:        contact.job_title,
    website:          contact.website,
    source:           contact.source,
    linkedin_url:     contact.linkedin_url,
    address:          contact.address,
    notes:            contact.notes,
    meta:             contact.meta,
    is_active:        contact.is_active === 1,
    created_at:       contact.created_at,
    updated_at:       contact.updated_at,
  };
}