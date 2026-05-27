import type { OrganizationData, OrgListItem } from "./org.api";
import type { OrgRole } from "./org.constants";

/**
 * UI-layer org — what components and stores work with after normalisation.
 */
export interface ActiveOrg {
  id: string;
  name: string;
  slug: string;
  plan: string;
  logo_url: string | null;
  is_active: boolean;   // normalised from 0 | 1
  role: OrgRole;        // current user's role in this org
  joined_at?: string;
}

/**
 * Map OrgListItem (from /mine) → UI ActiveOrg.
 * Use this after fetching the org list.
 */
export function toActiveOrgFromList(item: OrgListItem): ActiveOrg {
  return {
    id:        item.id,
    name:      item.name,
    slug:      item.slug,
    plan:      item.plan,
    logo_url:  item.logo_url,
    is_active: item.is_active === 1,
    role:      item.role,
    joined_at: item.joined_at,
  };
}

/**
 * Map OrganizationData (from create / get by id) → UI ActiveOrg.
 * Role must be passed separately since OrganizationData does not include it.
 */
export function toActiveOrgFromData(
  org: OrganizationData,
  role: OrgRole
): ActiveOrg {
  return {
    id:        org.id,
    name:      org.name,
    slug:      org.slug,
    plan:      org.plan,
    logo_url:  org.logo_url,
    is_active: org.is_active === 1,
    role,
  };
}