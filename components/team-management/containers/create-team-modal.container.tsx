"use client";

import { useMemo, useState } from "react";
import { CreateTeamModalPresenter } from "../presenters/create-team-modal.presenter";
import type {
  CreateTeamUnitPayload,
  TeamType,
  UIMember,
  UITeamUnit,
} from "@/types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  teams: UITeamUnit[];
  members: UIMember[];
  onSubmit: (payload: CreateTeamUnitPayload) => Promise<void> | void;
  isSubmitting?: boolean;
}

const ROOT_VALUE = "__root__";
const NO_MANAGER_VALUE = "__none__";

export function CreateTeamModalContainer({
  isOpen,
  onClose,
  teams,
  members,
  onSubmit,
  isSubmitting,
}: Props) {
  const [name, setName] = useState("");
  const [teamType, setTeamType] = useState<TeamType>("team");
  const [parentTeamId, setParentTeamId] = useState(ROOT_VALUE);
  const [managerUserId, setManagerUserId] = useState(NO_MANAGER_VALUE);
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);

  const resetForm = () => {
    setName("");
    setTeamType("team");
    setParentTeamId(ROOT_VALUE);
    setManagerUserId(NO_MANAGER_VALUE);
    setDescription("");
    setIsActive(true);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const selectedParent = useMemo(
    () => teams.find((team) => team.id === parentTeamId) ?? null,
    [parentTeamId, teams]
  );

  const selectedManager = useMemo(
    () => members.find((member) => member.user.id === managerUserId) ?? null,
    [managerUserId, members]
  );

  const handleSubmit = async () => {
    await onSubmit({
      name: name.trim(),
      team_type: teamType,
      parent_team_id: parentTeamId === ROOT_VALUE ? null : parentTeamId,
      manager_user_id: managerUserId === NO_MANAGER_VALUE ? null : managerUserId,
      description: description.trim() || null,
      is_active: isActive,
    });
    resetForm();
  };

  return (
    <CreateTeamModalPresenter
      isOpen={isOpen}
      onClose={handleClose}
      name={name}
      setName={setName}
      teamType={teamType}
      setTeamType={setTeamType}
      parentTeamId={parentTeamId}
      setParentTeamId={setParentTeamId}
      managerUserId={managerUserId}
      setManagerUserId={setManagerUserId}
      description={description}
      setDescription={setDescription}
      isActive={isActive}
      setIsActive={setIsActive}
      teams={teams}
      members={members}
      selectedParent={selectedParent}
      selectedManagerName={selectedManager?.user.name ?? null}
      rootValue={ROOT_VALUE}
      noManagerValue={NO_MANAGER_VALUE}
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
    />
  );
}
