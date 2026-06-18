import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ZodError, type ZodType } from "zod";
import { toast } from "sonner";
import {
  teamService,
  type AssignTeamUnitMemberPayload,
  type ChangeTeamMemberRolePayload,
  type ChangeTeamMemberStatusPayload,
  type CreateTeamUnitPayload,
  type MoveTeamUnitPayload,
  type UpdateTeamUnitPayload,
} from "@/services/team-service";
import {
  toUIAssignedTeamMember,
  toUITeamTreeMember,
  toUITeamUnit,
  toUITeamUnitMember,
  toUITeamUnitTree,
  assignTeamUnitMemberPayloadSchema,
  changeTeamMemberRolePayloadSchema,
  changeTeamMemberStatusPayloadSchema,
  createTeamUnitPayloadSchema,
  moveTeamUnitPayloadSchema,
  updateTeamUnitPayloadSchema,
} from "@/types";
import { getUserFriendlyError } from "@/lib/errors";

export type {
  AssignTeamUnitMemberPayload,
  ChangeTeamMemberRolePayload,
  ChangeTeamMemberStatusPayload,
  CreateTeamUnitPayload,
  MoveTeamUnitPayload,
  UpdateTeamUnitPayload,
};

export const teamKeys = {
  all: (orgId: string) => ["teams", orgId] as const,
  orgMembers: (orgId: string) => ["teams", orgId, "members"] as const,
  tree: (orgId: string) => ["teams", orgId, "tree"] as const,
  units: (orgId: string) => ["teams", orgId, "units"] as const,
  unitMembers: (orgId: string, unitId: string) => ["teams", orgId, "units", unitId, "members"] as const,
};

function toApiError(message: string | undefined, fallback: string): Error {
  const error = new Error(message ?? fallback) as Error & {
    response: { status: number; data: { success: false; message: string } };
  };
  error.response = {
    status: 400,
    data: { success: false, message: message ?? fallback },
  };
  return error;
}

function formatZodError(error: ZodError): string {
  const issue = error.issues[0];
  if (!issue) return "Invalid team payload";

  const path = issue.path.length > 0 ? `${issue.path.join(".")}: ` : "";
  return `${path}${issue.message}`;
}

function validateTeamPayload<T>(schema: ZodType<T>, payload: unknown): T {
  try {
    return schema.parse(payload);
  } catch (error) {
    if (error instanceof ZodError) {
      throw toApiError(formatZodError(error), "Invalid team payload");
    }
    throw error;
  }
}

function invalidateTeamLists(queryClient: ReturnType<typeof useQueryClient>, orgId: string) {
  queryClient.invalidateQueries({ queryKey: teamKeys.tree(orgId) });
  queryClient.invalidateQueries({ queryKey: teamKeys.units(orgId) });
  queryClient.invalidateQueries({ queryKey: teamKeys.orgMembers(orgId) });
}

export function useTeamsTree(orgId: string) {
  return useQuery({
    queryKey: teamKeys.tree(orgId),
    queryFn: () => teamService.tree(orgId).then((res) => res.data),
    enabled: !!orgId,
    placeholderData: keepPreviousData,
    select: (response) => {
      if (!response.success || !response.data) {
        return { total_teams: 0, total_members: 0, tree: [], unassigned_members: [] };
      }

      return {
        total_teams: response.data.total_teams,
        total_members: response.data.total_members,
        tree: response.data.tree.map(toUITeamUnitTree),
        unassigned_members: response.data.unassigned_members.map(toUITeamTreeMember),
      };
    },
  });
}

export function useTeamUnits(orgId: string) {
  return useQuery({
    queryKey: teamKeys.units(orgId),
    queryFn: () => teamService.listUnits(orgId).then((res) => res.data),
    enabled: !!orgId,
    placeholderData: keepPreviousData,
    select: (response) => {
      if (!response.success || !response.data?.teams) {
        return { total: 0, teams: [] };
      }

      return {
        total: response.data.total,
        teams: response.data.teams.map(toUITeamUnit),
      };
    },
  });
}

export function useTeamUnitMembers(orgId: string, unitId: string) {
  return useQuery({
    queryKey: teamKeys.unitMembers(orgId, unitId),
    queryFn: () => teamService.listUnitMembers(orgId, unitId).then((res) => res.data),
    enabled: !!orgId && !!unitId,
    placeholderData: keepPreviousData,
    select: (response) => {
      if (!response.success || !response.data?.members) {
        return { total: 0, members: [] };
      }

      return {
        total: response.data.total,
        members: response.data.members.map(toUITeamUnitMember),
      };
    },
  });
}

export function useCreateTeamUnit(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: CreateTeamUnitPayload) => {
      const parsedPayload = validateTeamPayload(createTeamUnitPayloadSchema, payload);
      const res = await teamService.createUnit(orgId, parsedPayload);
      if (!res.data.success) throw toApiError(res.data.message, "Failed to create team.");
      return res.data;
    },
    onSuccess: (response) => {
      invalidateTeamLists(queryClient, orgId);
      toast.success(response.message ?? "Team created.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "createTeam"));
    },
  });

  return { ...mutation, isCreating: mutation.isPending };
}

export function useUpdateTeamUnit(orgId: string, unitId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: UpdateTeamUnitPayload) => {
      const parsedPayload = validateTeamPayload(updateTeamUnitPayloadSchema, payload);
      const res = await teamService.updateUnit(orgId, unitId, parsedPayload);
      if (!res.data.success) throw toApiError(res.data.message, "Failed to update team.");
      return res.data;
    },
    onSuccess: (response) => {
      invalidateTeamLists(queryClient, orgId);
      toast.success(response.message ?? "Team updated.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "updateTeam"));
    },
  });

  return { ...mutation, isUpdating: mutation.isPending };
}

export function useUpdateTeamUnitById(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      unitId,
      payload,
    }: {
      unitId: string;
      payload: UpdateTeamUnitPayload;
    }) => {
      const parsedPayload = validateTeamPayload(updateTeamUnitPayloadSchema, payload);
      const res = await teamService.updateUnit(orgId, unitId, parsedPayload);
      if (!res.data.success) throw toApiError(res.data.message, "Failed to update team.");
      return res.data;
    },
    onSuccess: (response) => {
      invalidateTeamLists(queryClient, orgId);
      toast.success(response.message ?? "Team updated.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "updateTeam"));
    },
  });

  return { ...mutation, isUpdating: mutation.isPending };
}

export function useMoveTeamUnit(orgId: string, unitId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: MoveTeamUnitPayload) => {
      const parsedPayload = validateTeamPayload(moveTeamUnitPayloadSchema, payload);
      const res = await teamService.moveUnit(orgId, unitId, parsedPayload);
      if (!res.data.success) throw toApiError(res.data.message, "Failed to move team.");
      return res.data;
    },
    onSuccess: (response) => {
      invalidateTeamLists(queryClient, orgId);
      toast.success(response.message ?? "Team moved.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "moveTeam"));
    },
  });

  return { ...mutation, isMoving: mutation.isPending };
}

export function useMoveTeamUnitById(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      unitId,
      payload,
    }: {
      unitId: string;
      payload: MoveTeamUnitPayload;
    }) => {
      const parsedPayload = validateTeamPayload(moveTeamUnitPayloadSchema, payload);
      const res = await teamService.moveUnit(orgId, unitId, parsedPayload);
      if (!res.data.success) throw toApiError(res.data.message, "Failed to move team.");
      return res.data;
    },
    onSuccess: (response) => {
      invalidateTeamLists(queryClient, orgId);
      toast.success(response.message ?? "Team moved.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "moveTeam"));
    },
  });

  return { ...mutation, isMoving: mutation.isPending };
}

export function useDeleteTeamUnit(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (unitId: string) => {
      const res = await teamService.deleteUnit(orgId, unitId);
      if (!res.data.success) throw toApiError(res.data.message, "Failed to delete team.");
      return res.data;
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: teamKeys.all(orgId) });
      toast.success(response.message ?? "Team deleted.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "deleteTeam"));
    },
  });

  return { ...mutation, isDeleting: mutation.isPending };
}

export function useAssignTeamUnitMember(orgId: string, unitId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: AssignTeamUnitMemberPayload) => {
      const parsedPayload = validateTeamPayload(assignTeamUnitMemberPayloadSchema, payload);
      const res = await teamService.assignUnitMember(orgId, unitId, parsedPayload);
      if (!res.data.success) throw toApiError(res.data.message, "Failed to assign member.");
      return res.data;
    },
    onSuccess: (response) => {
      invalidateTeamLists(queryClient, orgId);
      queryClient.invalidateQueries({ queryKey: teamKeys.unitMembers(orgId, unitId) });
      toast.success(response.message ?? "Member assigned to team.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "assignTeamMember"));
    },
  });

  return { ...mutation, isAssigning: mutation.isPending };
}

export function useAssignTeamUnitMemberToTeam(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      unitId,
      payload,
    }: {
      unitId: string;
      payload: AssignTeamUnitMemberPayload;
    }) => {
      const parsedPayload = validateTeamPayload(assignTeamUnitMemberPayloadSchema, payload);
      const res = await teamService.assignUnitMember(orgId, unitId, parsedPayload);
      if (!res.data.success) throw toApiError(res.data.message, "Failed to assign member.");
      return { ...res.data, unitId };
    },
    onSuccess: (response) => {
      invalidateTeamLists(queryClient, orgId);
      queryClient.invalidateQueries({ queryKey: teamKeys.unitMembers(orgId, response.unitId) });
      toast.success(response.message ?? "Member assigned to team.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "assignTeamMember"));
    },
  });

  return { ...mutation, isAssigning: mutation.isPending };
}

export function useRemoveTeamUnitMember(orgId: string, unitId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (userId: string) => {
      const res = await teamService.removeUnitMember(orgId, unitId, userId);
      if (!res.data.success) throw toApiError(res.data.message, "Failed to remove member.");
      return {
        ...res.data,
        member: res.data.data?.member ? toUIAssignedTeamMember(res.data.data.member) : null,
      };
    },
    onSuccess: (response) => {
      invalidateTeamLists(queryClient, orgId);
      queryClient.invalidateQueries({ queryKey: teamKeys.unitMembers(orgId, unitId) });
      toast.success(response.message ?? "Member removed from team.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "removeTeamMember"));
    },
  });

  return { ...mutation, isRemoving: mutation.isPending };
}

export function useRemoveTeamUnitMemberFromTeam(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      unitId,
      userId,
    }: {
      unitId: string;
      userId: string;
    }) => {
      const res = await teamService.removeUnitMember(orgId, unitId, userId);
      if (!res.data.success) throw toApiError(res.data.message, "Failed to remove member.");
      return {
        ...res.data,
        unitId,
        member: res.data.data?.member ? toUIAssignedTeamMember(res.data.data.member) : null,
      };
    },
    onSuccess: (response) => {
      invalidateTeamLists(queryClient, orgId);
      queryClient.invalidateQueries({ queryKey: teamKeys.unitMembers(orgId, response.unitId) });
      toast.success(response.message ?? "Member removed from team.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "removeTeamMember"));
    },
  });

  return { ...mutation, isRemoving: mutation.isPending };
}

export function useChangeTeamMemberRole(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      teamMemberId,
      payload,
    }: {
      teamMemberId: string;
      payload: ChangeTeamMemberRolePayload;
    }) => {
      const parsedPayload = validateTeamPayload(changeTeamMemberRolePayloadSchema, payload);
      const res = await teamService.changeMemberRole(orgId, teamMemberId, parsedPayload);
      if (!res.data.success) throw toApiError(res.data.message, "Failed to change member role.");
      return res.data;
    },
    onSuccess: (response) => {
      invalidateTeamLists(queryClient, orgId);
      toast.success(response.message ?? "Member role updated.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "changeTeamMemberRole"));
    },
  });

  return { ...mutation, isChangingRole: mutation.isPending };
}

export function useChangeTeamMemberStatus(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({
      teamMemberId,
      payload,
    }: {
      teamMemberId: string;
      payload: ChangeTeamMemberStatusPayload;
    }) => {
      const parsedPayload = validateTeamPayload(changeTeamMemberStatusPayloadSchema, payload);
      const res = await teamService.changeMemberStatus(orgId, teamMemberId, parsedPayload);
      if (!res.data.success) throw toApiError(res.data.message, "Failed to change member status.");
      return res.data;
    },
    onSuccess: (response) => {
      invalidateTeamLists(queryClient, orgId);
      toast.success(response.message ?? "Member status updated.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "changeTeamMemberStatus"));
    },
  });

  return { ...mutation, isChangingStatus: mutation.isPending };
}

export function useDeleteTeamMember(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (teamMemberId: string) => {
      const res = await teamService.deleteMember(orgId, teamMemberId);
      if (!res.data.success) throw toApiError(res.data.message, "Failed to delete member.");
      return res.data;
    },
    onSuccess: (response) => {
      invalidateTeamLists(queryClient, orgId);
      toast.success(response.message ?? "Member deleted.");
    },
    onError: (error) => {
      toast.error(getUserFriendlyError(error, "deleteTeamMember"));
    },
  });

  return { ...mutation, isDeletingMember: mutation.isPending };
}
