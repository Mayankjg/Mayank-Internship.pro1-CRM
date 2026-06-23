"use client";

import { useState } from "react";
import { TeamManagementPresenter } from "../presenters/team-management.presenter";
import { InviteMemberModalContainer } from "./invite-member-modal.container";
import { CreateTeamModalContainer } from "./create-team-modal.container";
import { AddTeamMemberModalContainer } from "./add-team-member-modal.container";
import { EditTeamModalContainer } from "./edit-team-modal.container";
import { ChangeMemberRoleModalContainer } from "./change-member-role-modal.container";
import { CreateInviteCodeModalContainer } from "./create-invite-code-modal.container";
import { ConfirmActionDialogPresenter } from "../presenters/confirm-action-dialog.presenter";
import { useOrgStore } from "@/stores/org-store";
import { useCurrentPermissions } from "@/hooks/use-current-permissions";
import { useMembers } from "@/hooks/use-member";
import {
  useCreateInviteCode,
  useSendEmailInvite,
  useInviteCodes,
  useEmailInvites,
} from "@/hooks/use-invite";
import { useRoles } from "@/hooks/use-role";
import {
  useAssignTeamUnitMemberToTeam,
  useChangeTeamMemberRole,
  useChangeTeamMemberStatus,
  useCreateTeamUnit,
  useDeleteTeamMember,
  useDeleteTeamUnit,
  useMoveTeamUnitById,
  useRemoveTeamUnitMemberFromTeam,
  useTeamsTree,
  useTeamUnits,
  useUpdateTeamUnitById,
} from "@/hooks/use-team";
import type {
  AssignTeamUnitMemberPayload,
  ChangeTeamMemberRolePayload,
  ChangeTeamMemberStatusPayload,
  CreateInviteCodePayload,
  SendEmailInvitePayload,
  CreateTeamUnitPayload,
  MoveTeamUnitPayload,
  UITeamUnitTree,
  UIMember,
  UpdateTeamUnitPayload,
} from "@/types";

interface MemberAssignment {
  unitId: string;
  teamName: string;
}

type PendingConfirm =
  | { type: "delete-team"; teamId: string; title: string; description: string; confirmLabel: string }
  | { type: "delete-member"; teamMemberId: string; title: string; description: string; confirmLabel: string }
  | { type: "remove-member-from-team"; member: UIMember; title: string; description: string; confirmLabel: string };

export function TeamManagementContainer() {
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId = activeOrg?.id || "";
  const { canAccess } = useCurrentPermissions();
  const canInviteTeam = canAccess("team:invite");
  const canRemoveTeam = canAccess("team:remove");
  const canChangeRoles = canAccess("roles:write");

  // Real hooks
  const membersQuery = useMembers(orgId);
  const members = membersQuery.data?.members || [];
  const teamsQuery = useTeamUnits(orgId);
  const teams = teamsQuery.data?.teams || [];
  const teamsTreeQuery = useTeamsTree(orgId);
  const teamsTree = teamsTreeQuery.data?.tree || [];
  const rolesQuery = useRoles(orgId);
  const roles = rolesQuery.data || [];

  const sendEmailInvite = useSendEmailInvite(orgId);
  const createTeamUnit = useCreateTeamUnit(orgId);
  const assignTeamMember = useAssignTeamUnitMemberToTeam(orgId);
  const removeTeamMember = useRemoveTeamUnitMemberFromTeam(orgId);
  const changeMemberRole = useChangeTeamMemberRole(orgId);
  const changeMemberStatus = useChangeTeamMemberStatus(orgId);
  const deleteTeamMember = useDeleteTeamMember(orgId);
  const updateTeamUnit = useUpdateTeamUnitById(orgId);
  const moveTeamUnit = useMoveTeamUnitById(orgId);
  const deleteTeamUnit = useDeleteTeamUnit(orgId);
  const inviteCodesQuery = useInviteCodes(orgId);
  const inviteCodes = inviteCodesQuery.data || [];
  const createInviteCode = useCreateInviteCode(orgId);

  const inviteEmailsQuery = useEmailInvites(orgId);

  const inviteEmails =
    inviteEmailsQuery.data || [];

  const [activeTab, setActiveTab] = useState<
    "members" | "teams" | "invitations" | "inviteEmails" | "roles" | "access"
  >("teams");
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [isCreateTeamOpen, setIsCreateTeamOpen] = useState(false);
  const [isCreateCodeOpen, setIsCreateCodeOpen] = useState(false);
  const [addMemberTeamId, setAddMemberTeamId] = useState<string | null>(null);
  const [editTeamId, setEditTeamId] = useState<string | null>(null);
  const [changeRoleMemberId, setChangeRoleMemberId] = useState<string | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const editingTeam = teams.find((team) => team.id === editTeamId) ?? null;
  const roleMember = members.find((member) => member.team_id === changeRoleMemberId) ?? null;
  const memberAssignments = buildMemberAssignments(teamsTree);

  // Filter members by search
  const filteredMembers = members.filter((m) => {
    const search = searchTerm.toLowerCase();
    return (
      m.user.name.toLowerCase().includes(search) ||
      m.user.email.toLowerCase().includes(search)
    );
  });

  const handleInviteMember = async (data: SendEmailInvitePayload) => {
    if (!canInviteTeam) return;
    try {
      await sendEmailInvite.mutateAsync(data);
      setIsInviteOpen(false);
    } catch {
      // Error handled by the hook
    }
  };

  const handleCreateTeam = async (payload: CreateTeamUnitPayload) => {
    if (!canInviteTeam) return;
    try {
      await createTeamUnit.mutateAsync(payload);
      setIsCreateTeamOpen(false);
      setActiveTab("teams");
    } catch {
      // Error handled by the hook
    }
  };

  const handleCreateInviteCode = async (payload: CreateInviteCodePayload) => {
    if (!canInviteTeam) return;
    try {
      await createInviteCode.mutateAsync(payload);
      setIsCreateCodeOpen(false);
      setActiveTab("invitations");
    } catch {
      // Error handled by the hook
    }
  };

  const handleAddMemberToTeam = async (
    unitId: string,
    payload: AssignTeamUnitMemberPayload
  ) => {
    if (!canInviteTeam) return;
    try {
      await assignTeamMember.mutateAsync({ unitId, payload });
      setAddMemberTeamId(null);
    } catch {
      // Error handled by the hook
    }
  };

  const handleEditTeam = async (
    unitId: string,
    updatePayload: UpdateTeamUnitPayload,
    movePayload: MoveTeamUnitPayload | null
  ) => {
    if (!canInviteTeam) return;
    try {
      await updateTeamUnit.mutateAsync({ unitId, payload: updatePayload });
      if (movePayload) {
        await moveTeamUnit.mutateAsync({ unitId, payload: movePayload });
      }
      setEditTeamId(null);
    } catch {
      // Error handled by the hook
    }
  };

  const handleDeleteTeam = async (teamId: string) => {
    if (!canRemoveTeam) return;
    const team = teams.find((item) => item.id === teamId);
    setPendingConfirm({
      type: "delete-team",
      teamId,
      title: "Delete team?",
      description: `This will delete ${team?.name ?? "this team"}. Delete leaf teams first if the team has children.`,
      confirmLabel: "Delete Team",
    });
  };

  const handleChangeMemberRole = async (
    teamMemberId: string,
    payload: ChangeTeamMemberRolePayload
  ) => {
    if (!canChangeRoles) return;
    try {
      await changeMemberRole.mutateAsync({ teamMemberId, payload });
      setChangeRoleMemberId(null);
    } catch {
      // Error handled by the hook
    }
  };

  const handleChangeMemberStatus = async (
    teamMemberId: string,
    payload: ChangeTeamMemberStatusPayload
  ) => {
    if (!canRemoveTeam) return;
    try {
      await changeMemberStatus.mutateAsync({ teamMemberId, payload });
    } catch {
      // Error handled by the hook
    }
  };

  const handleDeleteMember = async (teamMemberId: string) => {
    if (!canRemoveTeam) return;
    const member = members.find((item) => item.team_id === teamMemberId);
    setPendingConfirm({
      type: "delete-member",
      teamMemberId,
      title: "Delete membership?",
      description: `This will remove ${member?.user.name ?? "this member"} from the organization membership list.`,
      confirmLabel: "Delete Membership",
    });
  };

  const handleRemoveMemberFromTeam = async (member: UIMember) => {
    if (!canRemoveTeam) return;
    const assignment = memberAssignments[member.user.id];
    if (!assignment) return;
    setPendingConfirm({
      type: "remove-member-from-team",
      member,
      title: "Remove member from team?",
      description: `This will remove ${member.user.name} from ${assignment.teamName}.`,
      confirmLabel: "Remove Member",
    });
  };

  const handleConfirmAction = async () => {
    if (!pendingConfirm) return;
    if (pendingConfirm.type === "delete-team" && !canRemoveTeam) return;
    if (pendingConfirm.type === "delete-member" && !canRemoveTeam) return;
    if (pendingConfirm.type === "remove-member-from-team" && !canRemoveTeam) return;

    try {
      if (pendingConfirm.type === "delete-team") {
        await deleteTeamUnit.mutateAsync(pendingConfirm.teamId);
      }

      if (pendingConfirm.type === "delete-member") {
        await deleteTeamMember.mutateAsync(pendingConfirm.teamMemberId);
      }

      if (pendingConfirm.type === "remove-member-from-team") {
        const assignment = memberAssignments[pendingConfirm.member.user.id];
        if (!assignment) return;
        await removeTeamMember.mutateAsync({
          unitId: assignment.unitId,
          userId: pendingConfirm.member.user.id,
        });
      }

      setPendingConfirm(null);
    } catch {
      // Error handled by the hook
    }
  };

  return (
    <>
      <TeamManagementPresenter
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        members={filteredMembers}
        memberAssignments={memberAssignments}
        isMembersLoading={membersQuery.isLoading}
        totalMembers={membersQuery.data?.total_members ?? 0}
        teams={teams}
        teamsTree={teamsTree}
        isTeamsLoading={teamsQuery.isLoading || teamsTreeQuery.isLoading}
        inviteCodes={inviteCodes}
        isInviteCodesLoading={inviteCodesQuery.isLoading}
        inviteEmails={inviteEmails}
        isInviteEmailsLoading={inviteEmailsQuery.isLoading}   
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onInviteClick={canInviteTeam ? () => setIsInviteOpen(true) : undefined}
        onCreateTeamClick={canInviteTeam ? () => setIsCreateTeamOpen(true) : undefined}
        onCreateCodeClick={canInviteTeam ? () => setIsCreateCodeOpen(true) : undefined}
        onAddMemberClick={canInviteTeam ? (teamId) => setAddMemberTeamId(teamId) : undefined}
        onEditTeamClick={canInviteTeam ? (teamId) => setEditTeamId(teamId) : undefined}
        onDeleteTeamClick={canRemoveTeam ? handleDeleteTeam : undefined}
        isDeletingTeam={deleteTeamUnit.isPending}
        onChangeMemberRoleClick={canChangeRoles ? (teamMemberId) => setChangeRoleMemberId(teamMemberId) : undefined}
        onChangeMemberStatus={canRemoveTeam ? handleChangeMemberStatus : undefined}
        onDeleteMember={canRemoveTeam ? handleDeleteMember : undefined}
        onRemoveMemberFromTeam={canRemoveTeam ? handleRemoveMemberFromTeam : undefined}
      />

      {canInviteTeam && (
        <InviteMemberModalContainer
          isOpen={isInviteOpen}
          onClose={() => setIsInviteOpen(false)}
          teams={teams}
          members={members}
          roles={roles}
          isRolesLoading={rolesQuery.isLoading}
          onSubmit={handleInviteMember}
          isSubmitting={sendEmailInvite.isPending}
        />
      )}

      {canInviteTeam && (
        <CreateTeamModalContainer
          isOpen={isCreateTeamOpen}
          onClose={() => setIsCreateTeamOpen(false)}
          teams={teams}
          members={members}
          onSubmit={handleCreateTeam}
          isSubmitting={createTeamUnit.isPending}
        />
      )}

      {canInviteTeam && (
        <CreateInviteCodeModalContainer
          isOpen={isCreateCodeOpen}
          onClose={() => setIsCreateCodeOpen(false)}
          onSubmit={handleCreateInviteCode}
          isSubmitting={createInviteCode.isPending}
        />
      )}

      {canInviteTeam && addMemberTeamId && (
        <AddTeamMemberModalContainer
          key={addMemberTeamId}
          isOpen={!!addMemberTeamId}
          onClose={() => setAddMemberTeamId(null)}
          teams={teams}
          members={members}
          initialTeamId={addMemberTeamId}
          onSubmit={handleAddMemberToTeam}
          isSubmitting={assignTeamMember.isPending}
        />
      )}

      {canInviteTeam && editingTeam && (
        <EditTeamModalContainer
          key={editingTeam.id}
          isOpen={!!editingTeam}
          onClose={() => setEditTeamId(null)}
          team={editingTeam}
          teams={teams}
          members={members}
          onSubmit={handleEditTeam}
          isSubmitting={updateTeamUnit.isPending || moveTeamUnit.isPending}
        />
      )}

      {canChangeRoles && roleMember && (
        <ChangeMemberRoleModalContainer
          key={roleMember.team_id}
          isOpen={!!roleMember}
          onClose={() => setChangeRoleMemberId(null)}
          member={roleMember}
          roles={roles}
          isRolesLoading={rolesQuery.isLoading}
          onSubmit={handleChangeMemberRole}
          isSubmitting={changeMemberRole.isPending}
        />
      )}
      <ConfirmActionDialogPresenter
        isOpen={!!pendingConfirm}
        title={pendingConfirm?.title ?? ""}
        description={pendingConfirm?.description ?? ""}
        confirmLabel={pendingConfirm?.confirmLabel ?? "Confirm"}
        onClose={() => setPendingConfirm(null)}
        onConfirm={handleConfirmAction}
        isPending={
          deleteTeamUnit.isPending ||
          deleteTeamMember.isPending ||
          removeTeamMember.isPending
        }
      />
    </>
  );
}

function buildMemberAssignments(teamsTree: UITeamUnitTree[]): Record<string, MemberAssignment> {
  const assignments: Record<string, MemberAssignment> = {};

  const visit = (team: UITeamUnitTree) => {
    for (const member of team.members) {
      assignments[member.user.id] = {
        unitId: team.id,
        teamName: team.name,
      };
    }

    for (const child of team.children) {
      visit(child);
    }
  };

  for (const team of teamsTree) {
    visit(team);
  }

  return assignments;
}
