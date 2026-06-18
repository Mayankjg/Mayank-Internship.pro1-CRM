"use client";

import { useState } from "react";
import { CreateInviteCodeModalPresenter } from "../presenters/create-invite-code-modal.presenter";
import { ORG_ROLE, type CreateInviteCodePayload, type OrgRole } from "@/types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateInviteCodePayload) => Promise<void> | void;
  isSubmitting?: boolean;
}

export function CreateInviteCodeModalContainer({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting,
}: Props) {
  const [role, setRole] = useState<OrgRole>(ORG_ROLE.SALES);
  const [maxUses, setMaxUses] = useState("10");
  const [isUnlimited, setIsUnlimited] = useState(false);

  const resetForm = () => {
    setRole(ORG_ROLE.SALES);
    setMaxUses("10");
    setIsUnlimited(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async () => {
    await onSubmit({
      role,
      max_uses: isUnlimited ? null : Number(maxUses),
    });
    resetForm();
  };

  return (
    <CreateInviteCodeModalPresenter
      isOpen={isOpen}
      onClose={handleClose}
      role={role}
      setRole={setRole}
      maxUses={maxUses}
      setMaxUses={setMaxUses}
      isUnlimited={isUnlimited}
      setIsUnlimited={setIsUnlimited}
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
    />
  );
}
