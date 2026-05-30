export type {
  MemberPermissionData,          // ← renamed
  MemberRoleData,
  MemberUserData,
  MemberData,
  ListMembersData,
} from "./member.api";

export type { UIMember } from "./member.ui";
export { toUIMember, hasPermission } from "./member.ui";