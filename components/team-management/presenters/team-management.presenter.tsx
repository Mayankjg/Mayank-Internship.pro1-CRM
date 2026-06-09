"use client";

import { Users, Mail, Search, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TeamRowPresenter } from "./team-row.presenter";
import type { UIMember, InviteCodeItem, InviteEmailItem } from "@/types";

interface Props {
  activeTab:             "members" | "invitations" | "inviteEmails";
  setActiveTab:          (tab: "members" | "invitations" | "inviteEmails") => void;
  members:               UIMember[];
  isMembersLoading:      boolean;
  totalMembers:          number;
  inviteCodes:           InviteCodeItem[];
  isInviteCodesLoading:  boolean;
  inviteEmails:          InviteEmailItem[];
  isInviteEmailsLoading: boolean;
  searchTerm:            string;
  onSearchChange:        (value: string) => void;
  onInviteClick:         () => void;
}

export function TeamManagementPresenter({
  activeTab,
  setActiveTab,
  members,
  isMembersLoading,
  totalMembers,
  inviteCodes,
  inviteEmails,
  isInviteCodesLoading,
  isInviteEmailsLoading,
  searchTerm,
  onSearchChange,
  onInviteClick,
}: Props) {
  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day:   "numeric",
      year:  "numeric",
    });

  const isExpired = (dateString: string) => new Date(dateString) < new Date();

  const statusVariant = (status: InviteEmailItem["status"]) => {
    if (status === "accepted") return "active";
    if (status === "expired")  return "inactive";
    return "gray";   // pending
  };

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
        <Button onClick={onInviteClick} className="rounded-lg h-10">
          <UserPlus className="mr-2 h-4 w-4" />
          Invite Member
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 border-b border-[#e2e6f0]">
        <button
          onClick={() => setActiveTab("members")}
          className={`relative flex h-11 items-center gap-2 border-b-2 px-1 text-sm font-medium transition-all ${
            activeTab === "members"
              ? "border-black text-black"
              : "border-transparent text-gray-500 hover:text-black"
          }`}
        >
          <Users className="h-4 w-4" />
          Members
          {totalMembers > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gray-100 px-1.5 text-[11px] font-semibold text-gray-600">
              {totalMembers}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("invitations")}
          className={`relative flex h-11 items-center gap-2 border-b-2 px-1 text-sm font-medium transition-all ${
            activeTab === "invitations"
              ? "border-black text-black"
              : "border-transparent text-gray-500 hover:text-black"
          }`}
        >
          <Mail className="h-4 w-4" />
          Invite Codes
          {inviteCodes.length > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gray-100 px-1.5 text-[11px] font-semibold text-gray-600">
              {inviteCodes.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("inviteEmails")}
          className={`relative flex h-11 items-center gap-2 border-b-2 px-1 text-sm font-medium transition-all ${
            activeTab === "inviteEmails"
              ? "border-black text-black"
              : "border-transparent text-gray-500 hover:text-black"
          }`}
        >
          <Mail className="h-4 w-4" />
          Invite Emails
          {inviteEmails.length > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gray-100 px-1.5 text-[11px] font-semibold text-gray-600">
              {inviteEmails.length}
            </span>
          )}
        </button>
      </div>

      {/* Members tab */}
      {activeTab === "members" && (
        <div className="flex flex-col gap-4">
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

          <div className="bg-white border border-[#e2e6f0] overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Member</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Joined</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isMembersLoading ? (
                    <MembersTableSkeleton />
                  ) : members.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                        {searchTerm ? `No members match "${searchTerm}".` : "No members found."}
                      </TableCell>
                    </TableRow>
                  ) : (
                    members.map((member) => (
                      <TeamRowPresenter key={member.team_id} member={member} />
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      )}

      {/* Invite Codes tab */}
      {activeTab === "invitations" && (
        <div className="bg-white border border-[#e2e6f0] overflow-hidden shadow-sm w-full">
          <div className="overflow-x-auto">
            <Table className="w-full">
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Uses</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Expires</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isInviteCodesLoading ? (
                  <InviteCodesTableSkeleton />
                ) : inviteCodes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                      No invite codes yet. Send an invitation to get started.
                    </TableCell>
                  </TableRow>
                ) : (
                  inviteCodes.map((code) => (
                    <TableRow key={code.code}>
                      <TableCell>
                        <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">
                          {code.code}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="blue">{code.role}</Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {code.use_count}{code.max_uses !== null ? ` / ${code.max_uses}` : ""}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {formatDate(code.created_at)}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {formatDate(code.expires_at)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={isExpired(code.expires_at) ? "inactive" : "active"}>
                          {isExpired(code.expires_at) ? "Expired" : "Active"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Invite Emails tab */}
      {activeTab === "inviteEmails" && (
        <div className="bg-white border border-[#e2e6f0] overflow-hidden shadow-sm w-full">
          <div className="overflow-x-auto">
            <Table className="w-full">
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Invited By</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Expires</TableHead>
                  <TableHead>Accepted</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isInviteEmailsLoading ? (
                  <InviteEmailsTableSkeleton />
                ) : inviteEmails.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                      No invite emails found.
                    </TableCell>
                  </TableRow>
                ) : (
                  inviteEmails.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="text-sm">{item.email}</TableCell>

                      <TableCell>
                        <Badge variant="blue">{item.role.name}</Badge>
                      </TableCell>

                      <TableCell className="text-sm text-muted-foreground">
                        {item.invited_by.name}
                      </TableCell>

                      <TableCell className="text-sm text-muted-foreground">
                        {formatDate(item.created_at)}
                      </TableCell>

                      <TableCell className="text-sm text-muted-foreground">
                        {formatDate(item.expires_at)}
                      </TableCell>

                      <TableCell className="text-sm text-muted-foreground">
                        {item.accepted_at ? formatDate(item.accepted_at) : "—"}
                      </TableCell>

                      <TableCell>
                        <Badge variant={statusVariant(item.status)}>
                          {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                        </Badge>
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

function MembersTableSkeleton() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <TableRow key={i}>
          <TableCell>
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-44" />
              </div>
            </div>
          </TableCell>
          <TableCell><Skeleton className="h-6 w-16 rounded" /></TableCell>
          <TableCell><Skeleton className="h-4 w-28" /></TableCell>
          <TableCell><Skeleton className="h-6 w-16 rounded" /></TableCell>
          <TableCell><Skeleton className="h-4 w-24" /></TableCell>
        </TableRow>
      ))}
    </>
  );
}

function InviteCodesTableSkeleton() {
  return (
    <>
      {Array.from({ length: 3 }).map((_, i) => (
        <TableRow key={i}>
          <TableCell><Skeleton className="h-6 w-24 rounded" /></TableCell>
          <TableCell><Skeleton className="h-6 w-16 rounded" /></TableCell>
          <TableCell><Skeleton className="h-4 w-10" /></TableCell>
          <TableCell><Skeleton className="h-4 w-24" /></TableCell>
          <TableCell><Skeleton className="h-4 w-24" /></TableCell>
          <TableCell><Skeleton className="h-6 w-16 rounded" /></TableCell>
        </TableRow>
      ))}
    </>
  );
}

function InviteEmailsTableSkeleton() {
  return (
    <>
      {Array.from({ length: 3 }).map((_, i) => (
        <TableRow key={i}>
          <TableCell><Skeleton className="h-4 w-48" /></TableCell>
          <TableCell><Skeleton className="h-6 w-16 rounded" /></TableCell>
          <TableCell><Skeleton className="h-4 w-28" /></TableCell>
          <TableCell><Skeleton className="h-4 w-24" /></TableCell>
          <TableCell><Skeleton className="h-4 w-24" /></TableCell>
          <TableCell><Skeleton className="h-4 w-24" /></TableCell>
          <TableCell><Skeleton className="h-6 w-16 rounded" /></TableCell>
        </TableRow>
      ))}
    </>
  );
}