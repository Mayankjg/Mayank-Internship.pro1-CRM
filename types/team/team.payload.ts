import type { TeamMemberRole, TeamType } from "./team.api";

export interface CreateTeamUnitPayload {
  name: string;
  team_type: TeamType;
  parent_team_id: string | null;
  manager_user_id: string | null;
  description?: string | null;
  is_active?: boolean;
}

export interface UpdateTeamUnitPayload {
  name?: string;
  team_type?: TeamType;
  parent_team_id?: string | null;
  manager_user_id?: string | null;
  description?: string | null;
  is_active?: boolean;
}

export interface MoveTeamUnitPayload {
  parent_team_id: string | null;
}

export interface AssignTeamUnitMemberPayload {
  user_id: string;
  reports_to: string | null;
}

export interface ChangeTeamMemberRolePayload {
  role: TeamMemberRole;
}

export interface ChangeTeamMemberStatusPayload {
  is_active: boolean;
}
