/**
 * Organization Constants
 */

export const ORG_ROLE = {
  ADMIN:   "admin",
  MANAGER: "manager",
  MEMBER:  "member",
  AGENT:   "agent",
  SALES:   "sales",   // used in invite endpoints
} as const;

export type OrgRole = (typeof ORG_ROLE)[keyof typeof ORG_ROLE];

export const ORG_INVITE_TYPE = {
  EMAIL: "email",
  CODE:  "code",
} as const;

export type OrgInviteType = (typeof ORG_INVITE_TYPE)[keyof typeof ORG_INVITE_TYPE];