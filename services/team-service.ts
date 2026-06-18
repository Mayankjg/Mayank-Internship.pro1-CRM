import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type {
  AssignTeamUnitMemberData,
  AssignTeamUnitMemberPayload,
  ChangeTeamMemberRoleData,
  ChangeTeamMemberRolePayload,
  ChangeTeamMemberStatusData,
  ChangeTeamMemberStatusPayload,
  CreateTeamUnitPayload,
  DeleteTeamMemberData,
  DeleteTeamUnitData,
  ListTeamUnitMembersData,
  ListTeamUnitsData,
  MoveTeamUnitPayload,
  RemoveTeamUnitMemberData,
  TeamUnitDataResponse,
  TeamsTreeData,
  UpdateTeamUnitPayload,
} from "@/types";

export type {
  AssignTeamUnitMemberPayload,
  ChangeTeamMemberRolePayload,
  ChangeTeamMemberStatusPayload,
  CreateTeamUnitPayload,
  MoveTeamUnitPayload,
  UpdateTeamUnitPayload,
};

export type TeamsTreeResponse = ApiResponse<TeamsTreeData>;
export type ListTeamUnitsResponse = ApiResponse<ListTeamUnitsData>;
export type TeamUnitResponse = ApiResponse<TeamUnitDataResponse>;
export type DeleteTeamUnitResponse = ApiResponse<DeleteTeamUnitData>;
export type ListTeamUnitMembersResponse = ApiResponse<ListTeamUnitMembersData>;
export type AssignTeamUnitMemberResponse = ApiResponse<AssignTeamUnitMemberData>;
export type RemoveTeamUnitMemberResponse = ApiResponse<RemoveTeamUnitMemberData>;
export type ChangeTeamMemberRoleResponse = ApiResponse<ChangeTeamMemberRoleData>;
export type ChangeTeamMemberStatusResponse = ApiResponse<ChangeTeamMemberStatusData>;
export type DeleteTeamMemberResponse = ApiResponse<DeleteTeamMemberData>;

export const teamService = {
  tree: (orgId: string) =>
    api.get<TeamsTreeResponse>(API_ENDPOINTS.TEAMS.GET_TREE(orgId)),

  listUnits: (orgId: string) =>
    api.get<ListTeamUnitsResponse>(API_ENDPOINTS.TEAMS.GET_UNITS(orgId)),

  createUnit: (orgId: string, payload: CreateTeamUnitPayload) =>
    api.post<TeamUnitResponse>(API_ENDPOINTS.TEAMS.CREATE_UNIT(orgId), payload),

  updateUnit: (orgId: string, unitId: string, payload: UpdateTeamUnitPayload) =>
    api.patch<TeamUnitResponse>(API_ENDPOINTS.TEAMS.UPDATE_UNIT(orgId, unitId), payload),

  moveUnit: (orgId: string, unitId: string, payload: MoveTeamUnitPayload) =>
    api.patch<TeamUnitResponse>(API_ENDPOINTS.TEAMS.MOVE_UNIT(orgId, unitId), payload),

  deleteUnit: (orgId: string, unitId: string) =>
    api.delete<DeleteTeamUnitResponse>(API_ENDPOINTS.TEAMS.DELETE_UNIT(orgId, unitId)),

  listUnitMembers: (orgId: string, unitId: string) =>
    api.get<ListTeamUnitMembersResponse>(API_ENDPOINTS.TEAMS.GET_UNIT_MEMBERS(orgId, unitId)),

  assignUnitMember: (orgId: string, unitId: string, payload: AssignTeamUnitMemberPayload) =>
    api.post<AssignTeamUnitMemberResponse>(API_ENDPOINTS.TEAMS.ASSIGN_UNIT_MEMBER(orgId, unitId), payload),

  removeUnitMember: (orgId: string, unitId: string, userId: string) =>
    api.delete<RemoveTeamUnitMemberResponse>(API_ENDPOINTS.TEAMS.REMOVE_UNIT_MEMBER(orgId, unitId, userId)),

  changeMemberRole: (orgId: string, teamMemberId: string, payload: ChangeTeamMemberRolePayload) =>
    api.patch<ChangeTeamMemberRoleResponse>(API_ENDPOINTS.TEAMS.CHANGE_MEMBER_ROLE(orgId, teamMemberId), payload),

  changeMemberStatus: (orgId: string, teamMemberId: string, payload: ChangeTeamMemberStatusPayload) =>
    api.patch<ChangeTeamMemberStatusResponse>(API_ENDPOINTS.TEAMS.CHANGE_MEMBER_STATUS(orgId, teamMemberId), payload),

  deleteMember: (orgId: string, teamMemberId: string) =>
    api.delete<DeleteTeamMemberResponse>(API_ENDPOINTS.TEAMS.DELETE_MEMBER(orgId, teamMemberId)),
};
