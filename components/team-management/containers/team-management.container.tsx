"use client";

import { useState } from "react";
import { TeamManagementPresenter } from "../presenters/team-management.presenter";
import { InviteMemberModalContainer } from "./invite-member-modal.container";
import { useOrgStore } from "@/stores/org-store";
import { useMembers } from "@/hooks/use-member";
import { useSendEmailInvite, useInviteCodes, useEmailInvites } from "@/hooks/use-invite";
import type { OrgRole, UIMember } from "@/types";

export function TeamManagementContainer() {
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId = activeOrg?.id || "";

  // Real hooks
  const membersQuery = useMembers(orgId);
  const members = membersQuery.data?.members || [];

  const sendEmailInvite = useSendEmailInvite(orgId);
  const inviteCodesQuery = useInviteCodes(orgId);
  const inviteCodes = inviteCodesQuery.data || [];

  const inviteEmailsQuery = useEmailInvites(orgId);

  const inviteEmails =
    inviteEmailsQuery.data || [];

  const [activeTab, setActiveTab] = useState<"members" | "invitations" | "inviteEmails">("members");
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Filter members by search
  const filteredMembers = members.filter((m) => {
    const search = searchTerm.toLowerCase();
    return (
      m.user.name.toLowerCase().includes(search) ||
      m.user.email.toLowerCase().includes(search)
    );
  });

  const handleInviteMember = async (data: { email: string; role: OrgRole }) => {
    try {
      await sendEmailInvite.mutateAsync({ email: data.email, role: data.role });
      setIsInviteOpen(false);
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
        isMembersLoading={membersQuery.isLoading}
        totalMembers={membersQuery.data?.total_members ?? 0}
        inviteCodes={inviteCodes}
        isInviteCodesLoading={inviteCodesQuery.isLoading}
        inviteEmails={inviteEmails}
        isInviteEmailsLoading={inviteEmailsQuery.isLoading}   
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onInviteClick={() => setIsInviteOpen(true)}
      />

      <InviteMemberModalContainer
        isOpen={isInviteOpen}
        onClose={() => setIsInviteOpen(false)}
        onSubmit={handleInviteMember}
        isSubmitting={sendEmailInvite.isPending}
      />
    </>
  );
}