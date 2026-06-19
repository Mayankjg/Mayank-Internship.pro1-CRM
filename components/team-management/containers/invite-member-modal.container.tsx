"use client";

import { useState } from "react";
import { InviteMemberModalPresenter } from "../presenters/invite-member-modal.presenter";
import type { RoleListItem, UIMember, UITeamUnit } from "@/types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  teams: UITeamUnit[];
  members: UIMember[];
  roles: RoleListItem[];
  isRolesLoading?: boolean;
  onSubmit: (data: {
    email: string;
    role: string;
    team_id: string;
    reports_to: string | null;
    message?: string;
  }) => void;
  isSubmitting?: boolean;
}

const NO_REPORTS_TO_VALUE = "__no_reports_to__";

export function InviteMemberModalContainer({
  isOpen,
  onClose,
  teams,
  members,
  roles,
  isRolesLoading,
  onSubmit,
  isSubmitting,
}: Props) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("sales");
  const [teamId, setTeamId] = useState("");
  const [reportsTo, setReportsTo] = useState(NO_REPORTS_TO_VALUE);
  const [message, setMessage] = useState(
    "You are invited to join our organization. Please accept the invitation to get started."
  );

  const resetFields = () => {
    setEmail("");
    setRole("sales");
    setTeamId("");
    setReportsTo(NO_REPORTS_TO_VALUE);
    setMessage("You are invited to join our organization. Please accept the invitation to get started.");
  };

  const handleClose = () => {
    resetFields();
    onClose();
  };

  const handleSubmit = () => {
    onSubmit({
      email,
      role,
      team_id: teamId,
      reports_to: reportsTo === NO_REPORTS_TO_VALUE ? null : reportsTo,
      message: message.trim() || undefined,
    });
    resetFields();
  };

  return (
    <InviteMemberModalPresenter
      isOpen={isOpen}
      onClose={handleClose}
      teams={teams}
      members={members}
      roles={roles}
      isRolesLoading={isRolesLoading}
      email={email}
      setEmail={setEmail}
      role={role}
      setRole={setRole}
      teamId={teamId}
      setTeamId={setTeamId}
      reportsTo={reportsTo}
      setReportsTo={setReportsTo}
      message={message}
      setMessage={setMessage}
      noReportsToValue={NO_REPORTS_TO_VALUE}
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
    />
  );
}
