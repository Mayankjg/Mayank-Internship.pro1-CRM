"use client";

import { useState, useEffect } from "react";
import { InviteMemberModalPresenter } from "../presenters/invite-member-modal.presenter";

interface Props {
  members: any[];
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
}

export function InviteMemberModalContainer({
  members,
  isOpen,
  onClose,
  onSubmit,
}: Props) {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("Sales");
  const [department, setDepartment] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [manager, setManager] = useState("No manager");

  // Reset all fields when modal closes
  useEffect(() => {
    if (!isOpen) {
      setEmail("");
      setPhone("");
      setRole("Sales");
      setDepartment("");
      setJobTitle("");
      setManager("No manager");
    }
  }, [isOpen]);

  const handleSubmit = (data: { firstName: string; lastName: string }) => {
    onSubmit({
      firstName: data.firstName,
      lastName: data.lastName,
      email,
      phone,
      role,
      department,
      jobTitle,
      manager,
    });
  };

  return (
    <InviteMemberModalPresenter
      members={members}
      isOpen={isOpen}
      onClose={onClose}
      email={email}
      setEmail={setEmail}
      phone={phone}
      setPhone={setPhone}
      role={role}
      setRole={setRole}
      department={department}
      setDepartment={setDepartment}
      jobTitle={jobTitle}
      setJobTitle={setJobTitle}
      manager={manager}
      setManager={setManager}
      onSubmit={handleSubmit}
    />
  );
}