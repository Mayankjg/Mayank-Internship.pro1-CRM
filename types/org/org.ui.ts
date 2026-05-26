import type { OrganizationData, UserOrgRole } from "./org.api";
import type { OrgRole } from "./org.constants";

/**
 * UI-layer org — what components and stores work with.
 */
export interface ActiveOrg {
  id: string;
  name: string;
  slug: string;
  industry: string | null;
  role: OrgRole;             // current user's role in this org
}

/** Map API CreateOrgData / JoinOrgData → UI ActiveOrg */
export function toActiveOrg(
  org: OrganizationData,
  membership: UserOrgRole
): ActiveOrg {
  return {
    id:       org.id,
    name:     org.name,
    slug:     org.slug,
    industry: org.industry,
    role:     membership.role,
  };
}