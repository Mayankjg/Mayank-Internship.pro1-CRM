"use client";

import { useState } from "react";
import { TeamManagementPresenter } from "../presenters/team-management.presenter";
import { InviteMemberModalContainer } from "./invite-member-modal.container";
import { EditMemberModalPresenter } from "../presenters/edit-member-modal.presenter";

export interface TeamMember {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  department: string;
  jobTitle?: string;
  manager: string;
  phone?: string;
  status: "Active" | "Suspended";
  joined: string;
}

export interface Invitation {
  id: number;
  email: string;
  name: string;
  role: string;
  status: "ACCEPTED";
  expires: string;
  sent: string;
}

export function TeamManagementContainer() {
  const [activeTab, setActiveTab] = useState<"members" | "invitations">("members");
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<any>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editDepartment, setEditDepartment] = useState("");
  const [editJobTitle, setEditJobTitle] = useState("");
  const [editManager, setEditManager] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [members, setMembers] = useState<TeamMember[]>([
    {
      id: 1,
      firstName: "Mayank",
      lastName: "Modi",
      email: "store@foodchow.com",
      role: "Sales",
      department: "Inbound Leads",
      jobTitle: "Sales Executive",
      manager: "Jigar Doriwala",
      phone: "",
      status: "Active",
      joined: "5/15/2026",
    },
  ]);

  const [invitations, setInvitations] = useState<Invitation[]>([]);

  // ─── Handlers ────────────────────────────────────────────────────────────────

  const handleInviteMember = (data: {
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    phone: string;
    department: string;
    jobTitle: string;
    manager: string;
  }) => {
    const newMember: TeamMember = {
      id: Date.now(),
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      role: data.role,
      department: data.department,
      jobTitle: data.jobTitle,
      manager: data.manager,
      phone: data.phone,
      status: "Active",
      joined: new Date().toLocaleDateString(),
    };

    const newInvitation: Invitation = {
      id: Date.now() + 1,
      email: data.email,
      name: `${data.firstName} ${data.lastName}`,
      role: data.role,
      status: "ACCEPTED",
      expires: "12/31/2026",
      sent: new Date().toLocaleDateString(),
    };

    setMembers((prev) => [newMember, ...prev]);
    setInvitations((prev) => [newInvitation, ...prev]);
    setIsInviteOpen(false);
  };

  const handleEditMember = (member: any) => {
    setSelectedMember(member);
    setEditDepartment(member.department);
    setEditJobTitle(member.jobTitle || "");
    setEditManager(member.manager);
    setEditPhone(member.phone || "");
    setIsEditOpen(true);
  };

  const handleSaveEdit = () => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === selectedMember.id
          ? {
              ...m,
              department: editDepartment,
              jobTitle: editJobTitle,
              manager: editManager,
              phone: editPhone,
            }
          : m
      )
    );
    setIsEditOpen(false);
  };

  const handleSuspendMember = (memberId: number) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId
          ? { ...m, status: m.status === "Active" ? "Suspended" : "Active" }
          : m
      )
    );
  };

  // ─── Derived state ───────────────────────────────────────────────────────────

  const filteredMembers = members.filter(
    (member) =>
      `${member.firstName} ${member.lastName}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      member.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // ─── Render ──────────────────────────────────────────────────────────────────

  return (
    <>
      <TeamManagementPresenter
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        members={filteredMembers}
        invitations={invitations}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onInviteClick={() => setIsInviteOpen(true)}
        onEditMember={handleEditMember}
        onSuspendMember={handleSuspendMember}
      />

      <InviteMemberModalContainer
        members={members}
        isOpen={isInviteOpen}
        onClose={() => setIsInviteOpen(false)}
        onSubmit={handleInviteMember}
      />

      <EditMemberModalPresenter
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        member={selectedMember}
        members={members}
        department={editDepartment}
        setDepartment={setEditDepartment}
        jobTitle={editJobTitle}
        setJobTitle={setEditJobTitle}
        manager={editManager}
        setManager={setEditManager}
        phone={editPhone}
        setPhone={setEditPhone}
        onSave={handleSaveEdit}
      />
    </>
  );
}