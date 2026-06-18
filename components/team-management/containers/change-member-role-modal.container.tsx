"use client";

import { useState } from "react";
import { ChangeMemberRoleModalPresenter } from "../presenters/change-member-role-modal.presenter";
import type { ChangeTeamMemberRolePayload, TeamMemberRole, UIMember } from "@/types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  member: UIMember;
  onSubmit: (teamMemberId: string, payload: ChangeTeamMemberRolePayload) => Promise<void> | void;
  isSubmitting?: boolean;
}

export function ChangeMemberRoleModalContainer({
  isOpen,
  onClose,
  member,
  onSubmit,
  isSubmitting,
}: Props) {
  const [role, setRole] = useState<TeamMemberRole>(
    member.role.name as TeamMemberRole
  );

  const handleSubmit = async () => {
    await onSubmit(member.team_id, { role });
  };

  return (
    <ChangeMemberRoleModalPresenter
      isOpen={isOpen}
      onClose={onClose}
      member={member}
      role={role}
      setRole={setRole}
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
    />
  );
}
