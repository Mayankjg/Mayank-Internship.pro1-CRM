export const TEAM_TYPES = [
  "department",
  "region",
  "branch",
  "team",
  "sub_team",
  "sub-team",
] as const;

export const TEAM_MEMBER_ROLES = [
  "owner",
  "admin",
  "manager",
  "team_leader",
  "user",
  "viewer",
  "sales",
] as const;

export const TEAM_TYPE_LABELS: Record<(typeof TEAM_TYPES)[number], string> = {
  department: "Department",
  region: "Region",
  branch: "Branch",
  team: "Team",
  sub_team: "Sub Team",
  "sub-team": "Sub Team",
};

export const TEAM_MEMBER_ROLE_LABELS: Record<(typeof TEAM_MEMBER_ROLES)[number], string> = {
  owner: "Owner",
  admin: "Admin",
  manager: "Manager",
  team_leader: "Team Leader",
  user: "User",
  viewer: "Viewer",
  sales: "Sales",
};
