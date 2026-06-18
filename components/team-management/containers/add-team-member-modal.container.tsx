"use client";

import { useState } from "react";
import { AddTeamMemberModalPresenter } from "../presenters/add-team-member-modal.presenter";
import type {
  AssignTeamUnitMemberPayload,
  UIMember,
  UITeamUnit,
} from "@/types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  teams: UITeamUnit[];
  members: UIMember[];
  initialTeamId: string;
  onSubmit: (unitId: string, payload: AssignTeamUnitMemberPayload) => Promise<void> | void;
  isSubmitting?: boolean;
}

const NO_MANAGER_VALUE = "__none__";

export function AddTeamMemberModalContainer({
  isOpen,
  onClose,
  teams,
  members,
  initialTeamId,
  onSubmit,
  isSubmitting,
}: Props) {
  const [teamId, setTeamId] = useState(initialTeamId);
  const [userId, setUserId] = useState("");
  const [reportsTo, setReportsTo] = useState(NO_MANAGER_VALUE);

  const resetForm = () => {
    setTeamId(initialTeamId);
    setUserId("");
    setReportsTo(NO_MANAGER_VALUE);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async () => {
    await onSubmit(teamId, {
      user_id: userId,
      reports_to: reportsTo === NO_MANAGER_VALUE ? null : reportsTo,
    });
    resetForm();
  };

  return (
    <AddTeamMemberModalPresenter
      isOpen={isOpen}
      onClose={handleClose}
      teams={teams}
      members={members}
      teamId={teamId}
      setTeamId={setTeamId}
      userId={userId}
      setUserId={setUserId}
      reportsTo={reportsTo}
      setReportsTo={setReportsTo}
      noManagerValue={NO_MANAGER_VALUE}
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
    />
  );
}
