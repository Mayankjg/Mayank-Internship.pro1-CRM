import type { TEAM_MEMBER_ROLES, TEAM_TYPES } from "./team.constants";

export type TeamType = (typeof TEAM_TYPES)[number];

export type TeamActiveFlag = boolean | 0 | 1;

export type TeamMemberRole = (typeof TEAM_MEMBER_ROLES)[number];

export interface TeamUnitData {
  id: string;
  organization_id: string;
  parent_team_id: string | null;
  name: string;
  team_type: TeamType;
  manager_user_id: string | null;
  manager_name?: string | null;
  description: string | null;
  is_active: TeamActiveFlag;
  created_at: string;
  updated_at: string;
}

export interface TeamMemberUserData {
  id: string;
  name: string;
  email: string;
  phone: string | null;
}

export interface TeamMemberRoleData {
  id: string;
  name: string;
}

export interface TeamTreeMemberData {
  membership_id: string;
  reports_to: string | null;
  reports_to_name: string | null;
  is_active: TeamActiveFlag;
  joined_at: string;
  user: TeamMemberUserData;
  role: TeamMemberRoleData;
}

export interface TeamUnitTreeData extends TeamUnitData {
  children: TeamUnitTreeData[];
  members: TeamTreeMemberData[];
}

export interface TeamUnitMemberData {
  membership_id: string;
  team_id: string | null;
  reports_to: string | null;
  membership_is_active: TeamActiveFlag;
  joined_at: string;
  user_id: string;
  name: string;
  email: string;
  phone: string | null;
  role_id: string;
  role: string;
  team_name: string | null;
  reports_to_name: string | null;
}

export interface AssignedTeamMemberData {
  id: string;
  user_id: string;
  organization_id: string;
  role_id: string;
  team_id: string | null;
  reports_to: string | null;
  is_active: TeamActiveFlag;
  joined_at: string;
  name: string;
  email: string;
  phone: string | null;
  role_name: string;
}

export interface TeamsTreeData {
  total_teams: number;
  total_members: number;
  tree: TeamUnitTreeData[];
  unassigned_members: TeamTreeMemberData[];
}

export interface ListTeamUnitsData {
  total: number;
  teams: TeamUnitData[];
}

export interface TeamUnitDataResponse {
  team: TeamUnitData;
}

export interface DeleteTeamUnitData {
  team?: TeamUnitData;
}

export interface ListTeamUnitMembersData {
  total: number;
  members: TeamUnitMemberData[];
}

export interface AssignTeamUnitMemberData {
  member: AssignedTeamMemberData;
}

export interface RemoveTeamUnitMemberData {
  member: AssignedTeamMemberData;
}

export interface ChangeTeamMemberRoleData {
  member: AssignedTeamMemberData;
}

export interface ChangeTeamMemberStatusData {
  member: AssignedTeamMemberData;
}

export interface DeleteTeamMemberData {
  member?: AssignedTeamMemberData;
}
