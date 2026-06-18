import type {
  AssignedTeamMemberData,
  TeamTreeMemberData,
  TeamUnitData,
  TeamUnitMemberData,
  TeamUnitTreeData,
  TeamType,
} from "./team.api";
import {
  TEAM_MEMBER_ROLE_LABELS,
  TEAM_TYPE_LABELS,
} from "./team.constants";

export interface UITeamUnit {
  id: string;
  organization_id: string;
  parent_team_id: string | null;
  name: string;
  team_type: TeamType;
  team_type_label: string;
  manager_user_id: string | null;
  manager_name: string | null;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface UITeamTreeMember {
  membership_id: string;
  reports_to: string | null;
  reports_to_name: string | null;
  is_active: boolean;
  joined_at: string;
  user: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
  };
  role: {
    id: string;
    name: string;
  };
  role_label: string;
}

export interface UITeamUnitTree extends UITeamUnit {
  children: UITeamUnitTree[];
  members: UITeamTreeMember[];
}

export interface UITeamUnitMember {
  membership_id: string;
  team_id: string | null;
  reports_to: string | null;
  membership_is_active: boolean;
  joined_at: string;
  user_id: string;
  name: string;
  email: string;
  phone: string | null;
  role_id: string;
  role: string;
  role_label: string;
  team_name: string | null;
  reports_to_name: string | null;
}

export interface UIAssignedTeamMember {
  id: string;
  user_id: string;
  organization_id: string;
  role_id: string;
  team_id: string | null;
  reports_to: string | null;
  is_active: boolean;
  joined_at: string;
  name: string;
  email: string;
  phone: string | null;
  role_name: string;
  role_label: string;
}

export interface UITeamUnitTreeRow extends UITeamUnit {
  depth: number;
  parent_name: string | null;
  member_count: number;
}

function toBoolean(value: boolean | 0 | 1): boolean {
  return value === true || value === 1;
}

function getRoleLabel(role: string): string {
  return role in TEAM_MEMBER_ROLE_LABELS
    ? TEAM_MEMBER_ROLE_LABELS[role as keyof typeof TEAM_MEMBER_ROLE_LABELS]
    : role;
}

export function toUITeamUnit(team: TeamUnitData): UITeamUnit {
  return {
    id: team.id,
    organization_id: team.organization_id,
    parent_team_id: team.parent_team_id,
    name: team.name,
    team_type: team.team_type,
    team_type_label: TEAM_TYPE_LABELS[team.team_type],
    manager_user_id: team.manager_user_id,
    manager_name: team.manager_name ?? null,
    description: team.description,
    is_active: toBoolean(team.is_active),
    created_at: team.created_at,
    updated_at: team.updated_at,
  };
}

export function toUITeamTreeMember(member: TeamTreeMemberData): UITeamTreeMember {
  return {
    ...member,
    is_active: toBoolean(member.is_active),
    role_label: getRoleLabel(member.role.name),
  };
}

export function toUITeamUnitTree(team: TeamUnitTreeData): UITeamUnitTree {
  return {
    ...toUITeamUnit(team),
    children: team.children.map(toUITeamUnitTree),
    members: team.members.map(toUITeamTreeMember),
  };
}

export function toUITeamUnitMember(member: TeamUnitMemberData): UITeamUnitMember {
  return {
    ...member,
    membership_is_active: toBoolean(member.membership_is_active),
    role_label: getRoleLabel(member.role),
  };
}

export function toUIAssignedTeamMember(member: AssignedTeamMemberData): UIAssignedTeamMember {
  return {
    ...member,
    is_active: toBoolean(member.is_active),
    role_label: getRoleLabel(member.role_name),
  };
}

export function flattenTeamTree(
  teams: TeamUnitTreeData[],
  depth = 0,
  parentName: string | null = null
): UITeamUnitTreeRow[] {
  const rows: UITeamUnitTreeRow[] = [];

  for (const team of teams) {
    rows.push({
      ...toUITeamUnit(team),
      depth,
      parent_name: parentName,
      member_count: team.members.length,
    });

    rows.push(...flattenTeamTree(team.children, depth + 1, team.name));
  }

  return rows;
}
