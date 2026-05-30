"use client";

import { Users, Mail, Search, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TeamRowPresenter } from "./team-row.presenter";
import type { Invitation } from "../containers/team-management.container";

interface Props {
  activeTab: "members" | "invitations";
  setActiveTab: (tab: "members" | "invitations") => void;
  members: any[];
  invitations: Invitation[];
  searchTerm: string;
  onSearchChange: (value: string) => void;
  onInviteClick: () => void;
  onEditMember: (member: any) => void;
  onSuspendMember: (memberId: number) => void;
}

export function TeamManagementPresenter({
  activeTab,
  setActiveTab,
  members,
  invitations,
  searchTerm,
  onSearchChange,
  onInviteClick,
  onEditMember,
  onSuspendMember,
}: Props) {
  return (
    <div className="flex flex-col gap-6 w-full">

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <div className="flex items-center gap-2">
            <Users className="h-6 w-6 text-gray-900" />

            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
              Team Management
            </h1>
          </div>

          <p className="mt-1 text-gray-500">
            Manage your organization's team members, roles and invitations.
          </p>
        </div>

        <Button
          onClick={onInviteClick}
          className="rounded-lg h-10"
        >
          <UserPlus className="mr-2 h-4 w-4" />
          Invite Member
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 border-b border-[#e2e6f0]">

        <button
          onClick={() => setActiveTab("members")}
          className={`relative flex h-11 items-center gap-2 border-b-2 px-1 text-sm font-medium transition-all ${activeTab === "members"
            ? "border-black text-black"
            : "border-transparent text-gray-500 hover:text-black"
            }`}
        >
          <Users className="h-4 w-4" />

          Members

          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gray-100 px-1.5 text-[11px] font-semibold text-gray-600">
            {members.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("invitations")}
          className={`relative flex h-11 items-center gap-2 border-b-2 px-1 text-sm font-medium transition-all ${activeTab === "invitations"
            ? "border-black text-black"
            : "border-transparent text-gray-500 hover:text-black"
            }`}
        >
          <Mail className="h-4 w-4" />

          Invitations

          {invitations.length > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gray-100 px-1.5 text-[11px] font-semibold text-gray-600">
              {invitations.length}
            </span>
          )}
        </button>
      </div>

      {/* Members */}
      {activeTab === "members" && (
        <div className="flex flex-col gap-4">

          {/* Search */}
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />

            <Input
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search members..."
              className="pl-9 bg-white border-gray-200 h-9 rounded-lg text-sm"
            />
          </div>

          {/* Table */}
          <div className="bg-white border border-[#e2e6f0] overflow-hidden shadow-sm ">
            <div className="overflow-x-auto">

              <Table >
                <TableHeader>
                  <TableRow>
                    <TableHead>Member</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Manager</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead className="w-[70px] text-left">
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {members.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={8}
                        className="h-24 text-center text-muted-foreground"
                      >
                        No members found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    members.map((member) => (
                      <TeamRowPresenter
                        key={member.id}
                        member={member}
                        onEdit={onEditMember}
                        onSuspend={onSuspendMember}
                      />
                    ))
                  )}
                </TableBody>
              </Table>

            </div>
          </div>
        </div>
      )}

      {/* Invitations */}
      {activeTab === "invitations" && (
        <div className="bg-white border border-[#e2e6f0] overflow-hidden shadow-sm w-full">
          <div className="overflow-x-auto">

            <Table className="w-full">
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Sent</TableHead>
                  <TableHead>Expires</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {invitations.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="h-24 text-center text-muted-foreground"
                    >
                      No invitations yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  invitations.map((invite) => (
                    <TableRow key={invite.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-semibold text-foreground">
                            {invite.email}
                          </span>

                          <span className="text-xs text-muted-foreground mt-0.5">
                            {invite.name}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <Badge variant="blue">{invite.role}</Badge>
                      </TableCell>

                      <TableCell>
                        <Badge variant="active">{invite.status}</Badge>
                      </TableCell>


                      <TableCell className="text-muted-foreground font-medium">
                        {invite.sent}
                      </TableCell>
                      
                      <TableCell className="text-muted-foreground font-medium">
                        {invite.expires}
                      </TableCell>

                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>

          </div>
        </div>
      )}
    </div>
  );
}