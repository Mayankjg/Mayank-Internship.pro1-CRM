import { z } from "zod";
import { TEAM_MEMBER_ROLES, TEAM_TYPES } from "./team.constants";

export const teamTypeSchema = z.enum(TEAM_TYPES);
export const teamMemberRoleSchema = z.enum(TEAM_MEMBER_ROLES);

const nullableIdSchema = z.string().min(1).nullable();

export const createTeamUnitPayloadSchema = z.object({
  name:            z.string().trim().min(1, "Team name is required"),
  team_type:       teamTypeSchema,
  parent_team_id:  nullableIdSchema,
  manager_user_id: nullableIdSchema,
  description:     z.string().nullable().optional(),
  is_active:       z.boolean().optional(),
});

export const updateTeamUnitPayloadSchema = z.object({
  name:            z.string().trim().min(1, "Team name is required").optional(),
  team_type:       teamTypeSchema.optional(),
  parent_team_id:  nullableIdSchema.optional(),
  manager_user_id: nullableIdSchema.optional(),
  description:     z.string().nullable().optional(),
  is_active:       z.boolean().optional(),
});

export const moveTeamUnitPayloadSchema = z.object({
  parent_team_id: nullableIdSchema,
});

export const assignTeamUnitMemberPayloadSchema = z.object({
  user_id:    z.string().min(1, "User is required"),
  reports_to: nullableIdSchema,
});

export const changeTeamMemberRolePayloadSchema = z.object({
  role: teamMemberRoleSchema,
});

export const changeTeamMemberStatusPayloadSchema = z.object({
  is_active: z.boolean(),
});
