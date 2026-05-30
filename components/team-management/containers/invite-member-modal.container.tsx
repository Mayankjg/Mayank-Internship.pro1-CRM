"use client";

import { useState, useEffect } from "react";
import { InviteMemberModalPresenter } from "../presenters/invite-member-modal.presenter";
import type { OrgRole } from "@/types";
import { ORG_ROLE } from "@/types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { email: string; role: OrgRole }) => void;
  isSubmitting?: boolean;
}

export function InviteMemberModalContainer({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting,
}: Props) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<OrgRole>(ORG_ROLE.SALES);

  // Reset fields when modal closes
  useEffect(() => {
    if (!isOpen) {
      setEmail("");
      setRole(ORG_ROLE.SALES);
    }
  }, [isOpen]);

  const handleSubmit = () => {
    onSubmit({ email, role });
  };

  return (
    <InviteMemberModalPresenter
      isOpen={isOpen}
      onClose={onClose}
      email={email}
      setEmail={setEmail}
      role={role}
      setRole={setRole}
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
    />
  );
}
