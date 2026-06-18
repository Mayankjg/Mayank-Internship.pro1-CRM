"use client";

import { useState } from "react";
import { EditTeamModalPresenter } from "../presenters/edit-team-modal.presenter";
import type {
  MoveTeamUnitPayload,
  TeamType,
  UIMember,
  UITeamUnit,
  UpdateTeamUnitPayload,
} from "@/types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  team: UITeamUnit;
  teams: UITeamUnit[];
  members: UIMember[];
  onSubmit: (
    unitId: string,
    updatePayload: UpdateTeamUnitPayload,
    movePayload: MoveTeamUnitPayload | null
  ) => Promise<void> | void;
  isSubmitting?: boolean;
}

const ROOT_VALUE = "__root__";
const NO_MANAGER_VALUE = "__none__";

export function EditTeamModalContainer({
  isOpen,
  onClose,
  team,
  teams,
  members,
  onSubmit,
  isSubmitting,
}: Props) {
  const [name, setName] = useState(team.name);
  const [teamType, setTeamType] = useState<TeamType>(team.team_type);
  const [parentTeamId, setParentTeamId] = useState(team.parent_team_id ?? ROOT_VALUE);
  const [managerUserId, setManagerUserId] = useState(team.manager_user_id ?? NO_MANAGER_VALUE);
  const [description, setDescription] = useState(team.description ?? "");
  const [isActive, setIsActive] = useState(team.is_active);

  const handleSubmit = async () => {
    const nextParentTeamId = parentTeamId === ROOT_VALUE ? null : parentTeamId;
    const updatePayload: UpdateTeamUnitPayload = {
      name: name.trim(),
      team_type: teamType,
      manager_user_id: managerUserId === NO_MANAGER_VALUE ? null : managerUserId,
      description: description.trim() || null,
      is_active: isActive,
    };

    const movePayload =
      nextParentTeamId !== team.parent_team_id
        ? { parent_team_id: nextParentTeamId }
        : null;

    await onSubmit(team.id, updatePayload, movePayload);
  };

  return (
    <EditTeamModalPresenter
      isOpen={isOpen}
      onClose={onClose}
      team={team}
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
      teams={teams.filter((item) => item.id !== team.id)}
      members={members}
      rootValue={ROOT_VALUE}
      noManagerValue={NO_MANAGER_VALUE}
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
    />
  );
}
