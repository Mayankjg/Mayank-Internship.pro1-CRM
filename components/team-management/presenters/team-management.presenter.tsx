"use client";

import {
  Building2,
  ChevronRight,
  CircleDot,
  GitBranch,
  KeyRound,
  Mail,
  MoreHorizontal,
  Plus,
  Search,
  ShieldCheck,
  UserPlus,
  Users,
} from "lucide-react";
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TeamRowPresenter } from "./team-row.presenter";
import type {
  ChangeTeamMemberStatusPayload,
  InviteCodeItem,
  InviteEmailItem,
  UIMember,
  UITeamUnit,
  UITeamUnitTree,
} from "@/types";

type TeamTab = "members" | "teams" | "invitations" | "inviteEmails" | "roles" | "access";

interface Props {
  activeTab:             TeamTab;
  setActiveTab:          (tab: TeamTab) => void;
  members:               UIMember[];
  memberAssignments:     Record<string, { unitId: string; teamName: string }>;
  isMembersLoading:      boolean;
  totalMembers:          number;
  teams:                 UITeamUnit[];
  teamsTree:             UITeamUnitTree[];
  isTeamsLoading:        boolean;
  inviteCodes:           InviteCodeItem[];
  isInviteCodesLoading:  boolean;
  inviteEmails:          InviteEmailItem[];
  isInviteEmailsLoading: boolean;
  searchTerm:            string;
  onSearchChange:        (value: string) => void;
  onInviteClick:         () => void;
  onCreateTeamClick:     () => void;
  onCreateCodeClick:     () => void;
  onAddMemberClick:      (teamId: string) => void;
  onEditTeamClick:       (teamId: string) => void;
  onDeleteTeamClick:     (teamId: string) => void;
  isDeletingTeam:        boolean;
  onChangeMemberRoleClick: (teamMemberId: string) => void;
  onChangeMemberStatus:    (teamMemberId: string, payload: ChangeTeamMemberStatusPayload) => void;
  onDeleteMember:          (teamMemberId: string) => void;
  onRemoveMemberFromTeam:  (member: UIMember) => void;
}

export function TeamManagementPresenter({
  activeTab,
  setActiveTab,
  members,
  memberAssignments,
  isMembersLoading,
  totalMembers,
  teams,
  teamsTree,
  isTeamsLoading,
  inviteCodes,
  inviteEmails,
  isInviteCodesLoading,
  isInviteEmailsLoading,
  searchTerm,
  onSearchChange,
  onInviteClick,
  onCreateTeamClick,
  onCreateCodeClick,
  onAddMemberClick,
  onEditTeamClick,
  onDeleteTeamClick,
  isDeletingTeam,
  onChangeMemberRoleClick,
  onChangeMemberStatus,
  onDeleteMember,
  onRemoveMemberFromTeam,
}: Props) {
  const activeMembers = members.filter((member) => member.team_is_active).length;
  const pendingInvites = inviteEmails.filter((invite) => invite.status === "pending").length;
  const departments = teams.filter((team) => team.team_type === "department").length;
  const parentTeamNames = teams.reduce<Record<string, string>>((acc, team) => {
    acc[team.id] = team.name;
    return acc;
  }, {});

  const filteredTeams = teams.filter((team) => {
    const search = searchTerm.toLowerCase();
    return (
      team.name.toLowerCase().includes(search) ||
      team.team_type_label.toLowerCase().includes(search) ||
      (team.manager_name ?? "").toLowerCase().includes(search)
    );
  });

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
    return "gray";
  };

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Team Management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your organization&apos;s teams, members, roles and invitations.
          </p>
        </div>

        <div className="flex items-center gap-2 sm:ml-auto">
          <HeaderActionButton
            activeTab={activeTab}
            onInviteClick={onInviteClick}
            onCreateTeamClick={onCreateTeamClick}
            onCreateCodeClick={onCreateCodeClick}
          />
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as TeamTab)}>
        <TabsList variant="line" className="h-auto w-full justify-start gap-5 overflow-x-auto border-b border-border p-0">
          <TeamTabTrigger value="members" icon={Users} label="Members" count={totalMembers} />
          <TeamTabTrigger value="teams" icon={GitBranch} label="Teams" count={teams.length} />
          <TeamTabTrigger value="invitations" icon={Mail} label="Invitations" count={inviteCodes.length} />
          <TeamTabTrigger value="inviteEmails" icon={Mail} label="Emails" count={inviteEmails.length} />
          <TeamTabTrigger value="roles" icon={ShieldCheck} label="Roles" count={0} />
          <TeamTabTrigger value="access" icon={KeyRound} label="Access Requests" count={0} />
        </TabsList>

        <TabsContent value="members" className="mt-5 space-y-5">
          <StatsGrid
            totalMembers={totalMembers}
            activeMembers={activeMembers}
            pendingInvites={pendingInvites}
            departments={departments}
          />

          <Toolbar
            searchTerm={searchTerm}
            onSearchChange={onSearchChange}
            placeholder="Search members..."
          />

          <div className="data-table-container">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[300px] text-center">Member</TableHead>
                  <TableHead className="w-[140px] text-center">Role</TableHead>
                  <TableHead className="w-[160px] text-center">Phone</TableHead>
                  <TableHead className="w-[120px] text-center">Status</TableHead>
                  <TableHead className="w-[140px] text-center">Joined</TableHead>
                  <TableHead className="w-[180px] text-center">Team</TableHead>
                  <TableHead className="w-[100px] text-center">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isMembersLoading ? (
                  <MembersTableSkeleton />
                ) : members.length === 0 ? (
                  <EmptyRow
                    colSpan={7}
                    text={searchTerm ? `No members match "${searchTerm}".` : "No members found."}
                  />
                ) : (
                  members.map((member) => (
                    <TeamRowWithAction
                      key={member.user.id}
                      member={member}
                      assignedTeamName={memberAssignments[member.user.id]?.teamName ?? null}
                      onChangeRole={() => onChangeMemberRoleClick(member.team_id)}
                      onToggleStatus={() =>
                        onChangeMemberStatus(member.team_id, {
                          is_active: !member.team_is_active,
                        })
                      }
                      onRemoveFromTeam={() => onRemoveMemberFromTeam(member)}
                      onDeleteMember={() => onDeleteMember(member.team_id)}
                    />
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <TeamHierarchyPanel teamsTree={teamsTree} isLoading={isTeamsLoading} />
        </TabsContent>

        <TabsContent value="teams" className="mt-5 space-y-4">
          <Toolbar
            searchTerm={searchTerm}
            onSearchChange={onSearchChange}
            placeholder="Search teams..."
          />
          <TeamsTable
            teams={filteredTeams}
            isLoading={isTeamsLoading}
            parentTeamNames={parentTeamNames}
            onAddMemberClick={onAddMemberClick}
            onEditTeamClick={onEditTeamClick}
            onDeleteTeamClick={onDeleteTeamClick}
            isDeletingTeam={isDeletingTeam}
          />
        </TabsContent>

        <TabsContent value="invitations" className="mt-5">
          <InviteCodesTable
            inviteCodes={inviteCodes}
            isInviteCodesLoading={isInviteCodesLoading}
            formatDate={formatDate}
            isExpired={isExpired}
          />
        </TabsContent>

        <TabsContent value="inviteEmails" className="mt-5">
          <InviteEmailsTable
            inviteEmails={inviteEmails}
            isInviteEmailsLoading={isInviteEmailsLoading}
            formatDate={formatDate}
            statusVariant={statusVariant}
          />
        </TabsContent>

        <TabsContent value="roles" className="mt-5">
          <PlaceholderPanel
            icon={ShieldCheck}
            title="Roles and permissions"
            description="Role management endpoints are already available elsewhere in the app. This tab is ready for a role table."
          />
        </TabsContent>

        <TabsContent value="access" className="mt-5">
          <PlaceholderPanel
            icon={KeyRound}
            title="Access requests"
            description="Access request workflow is not connected to an API yet."
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function HeaderActionButton({
  activeTab,
  onInviteClick,
  onCreateTeamClick,
  onCreateCodeClick,
}: {
  activeTab: TeamTab;
  onInviteClick: () => void;
  onCreateTeamClick: () => void;
  onCreateCodeClick: () => void;
}) {
  if (activeTab === "teams") {
    return (
      <Button type="button" className="h-9 rounded-lg" onClick={onCreateTeamClick}>
        <Plus className="mr-2 h-4 w-4" />
        Create Team
      </Button>
    );
  }

  if (activeTab === "roles") {
    return (
      <Button type="button" className="h-9 rounded-lg">
        <Plus className="mr-2 h-4 w-4" />
        Create Role
      </Button>
    );
  }

  if (activeTab === "access") {
    return (
      <Button type="button" className="h-9 rounded-lg">
        <Plus className="mr-2 h-4 w-4" />
        Access Request
      </Button>
    );
  }

  if (activeTab === "invitations") {
    return (
      <Button type="button" className="h-9 rounded-lg" onClick={onCreateCodeClick}>
        <Plus className="mr-2 h-4 w-4" />
        Create Code
      </Button>
    );
  }

  return (
    <Button onClick={onInviteClick} className="h-9 rounded-lg">
      <UserPlus className="mr-2 h-4 w-4" />
      Invite Member
    </Button>
  );
}

function TeamTabTrigger({
  value,
  icon: Icon,
  label,
  count,
}: {
  value: TeamTab;
  icon: typeof Users;
  label: string;
  count: number;
}) {
  return (
    <TabsTrigger value={value} className="h-10 flex-none rounded-none px-0">
      <Icon className="h-4 w-4" />
      {label}
      {count > 0 && (
        <span className="ml-1 rounded-full bg-muted px-1.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
          {count}
        </span>
      )}
    </TabsTrigger>
  );
}

function StatsGrid({
  totalMembers,
  activeMembers,
  pendingInvites,
  departments,
}: {
  totalMembers: number;
  activeMembers: number;
  pendingInvites: number;
  departments: number;
}) {
  const activePercent = totalMembers > 0 ? Math.round((activeMembers / totalMembers) * 100) : 0;

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard icon={Users} label="Total Members" value={totalMembers} helper="Across organization" tone="blue" />
      <StatCard icon={CircleDot} label="Active Members" value={activeMembers} helper={`${activePercent}% of total`} tone="green" />
      <StatCard icon={Mail} label="Pending Invitations" value={pendingInvites} helper="Awaiting response" tone="purple" />
      <StatCard icon={Building2} label="Departments" value={departments} helper="Top-level team groups" tone="indigo" />
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  helper,
  tone,
}: {
  icon: typeof Users;
  label: string;
  value: number;
  helper: string;
  tone: "blue" | "green" | "purple" | "indigo";
}) {
  const toneClass = {
    blue: "bg-blue-50 text-blue-700",
    green: "bg-emerald-50 text-emerald-700",
    purple: "bg-purple-50 text-purple-700",
    indigo: "bg-indigo-50 text-indigo-700",
  }[tone];

  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-background p-4">
      <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${toneClass}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="text-xl font-semibold text-foreground">{value}</p>
        <p className="truncate text-xs text-muted-foreground">{helper}</p>
      </div>
    </div>
  );
}

function Toolbar({
  searchTerm,
  onSearchChange,
  placeholder,
}: {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <div className="relative w-full sm:max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="text"
          value={searchTerm}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={placeholder}
          className="h-9 rounded-lg pl-9"
        />
    </div>
  );
}

function TeamRowWithAction({
  member,
  assignedTeamName,
  onChangeRole,
  onToggleStatus,
  onRemoveFromTeam,
  onDeleteMember,
}: {
  member: UIMember;
  assignedTeamName: string | null;
  onChangeRole: () => void;
  onToggleStatus: () => void;
  onRemoveFromTeam: () => void;
  onDeleteMember: () => void;
}) {
  return (
    <TeamRowPresenter member={member}>
      <TableCell className="w-[180px] text-center text-sm text-muted-foreground">
        {assignedTeamName ?? "Unassigned"}
      </TableCell>
      <TableCell className="w-[100px] text-center">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuItem onClick={onChangeRole}>
              Change Role
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onToggleStatus}>
              {member.team_is_active ? "Suspend Member" : "Activate Member"}
            </DropdownMenuItem>
            <DropdownMenuItem disabled={!assignedTeamName} onClick={onRemoveFromTeam}>
              Remove from {assignedTeamName ?? "Team"}
            </DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onClick={onDeleteMember}>
              Delete Membership
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TeamRowPresenter>
  );
}

function TeamsTable({
  teams,
  isLoading,
  parentTeamNames,
  onAddMemberClick,
  onEditTeamClick,
  onDeleteTeamClick,
  isDeletingTeam,
}: {
  teams: UITeamUnit[];
  isLoading: boolean;
  parentTeamNames: Record<string, string>;
  onAddMemberClick: (teamId: string) => void;
  onEditTeamClick: (teamId: string) => void;
  onDeleteTeamClick: (teamId: string) => void;
  isDeletingTeam: boolean;
}) {
  return (
    <div className="data-table-container">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[260px] text-center">Team Name</TableHead>
            <TableHead className="w-[220px] text-center">Parent Team</TableHead>
            <TableHead className="w-[140px] text-center">Type</TableHead>
            <TableHead className="w-[180px] text-center">Team Leader</TableHead>
            <TableHead className="w-[120px] text-center">Status</TableHead>
            <TableHead className="w-[100px] text-center">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <GenericTableSkeleton columns={6} rows={5} />
          ) : teams.length === 0 ? (
            <EmptyRow colSpan={6} text="No teams found." />
          ) : (
            teams.map((team) => (
              <TableRow key={team.id}>
                <TableCell className="w-[260px] font-medium">{team.name}</TableCell>
                <TableCell className="w-[220px] text-muted-foreground">
                  {team.parent_team_id ? parentTeamNames[team.parent_team_id] ?? "Unknown parent" : "Root"}
                </TableCell>
                <TableCell className="w-[140px]">
                  <Badge variant="blue">{team.team_type_label}</Badge>
                </TableCell>
                <TableCell className="w-[180px] text-muted-foreground">
                  {team.manager_name ?? "Unassigned"}
                </TableCell>
                <TableCell className="w-[120px]">
                  <Badge variant={team.is_active ? "active" : "inactive"}>
                    {team.is_active ? "Active" : "Inactive"}
                  </Badge>
                </TableCell>
                <TableCell className="w-[100px] text-center">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button type="button" variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40">
                      <DropdownMenuItem onClick={() => onEditTeamClick(team.id)}>
                        Edit Team
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onAddMemberClick(team.id)}>
                        <UserPlus className="h-4 w-4" />
                        Add Member
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        variant="destructive"
                        disabled={isDeletingTeam}
                        onClick={() => onDeleteTeamClick(team.id)}
                      >
                        Delete Team
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

function TeamHierarchyPanel({
  teamsTree,
  isLoading,
}: {
  teamsTree: UITeamUnitTree[];
  isLoading: boolean;
}) {
  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(260px,0.75fr)_1.25fr]">
      <div className="rounded-lg border border-border bg-background p-4">
        <div className="mb-3 flex items-center gap-2">
          <GitBranch className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold">Team Hierarchy</h2>
        </div>
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-5 w-52" />
            <Skeleton className="h-5 w-44" />
          </div>
        ) : teamsTree.length === 0 ? (
          <p className="text-sm text-muted-foreground">No teams created yet.</p>
        ) : (
          <div className="space-y-1">
            {teamsTree.map((team) => (
              <HierarchyNode key={team.id} team={team} />
            ))}
          </div>
        )}
      </div>

      <div className="rounded-lg border border-border bg-background p-4">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold">Structure Preview</h2>
            <p className="text-xs text-muted-foreground">Root teams and child units from the tree API.</p>
          </div>
          <Badge variant="gray">{teamsTree.length} root</Badge>
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {teamsTree.length === 0 && !isLoading ? (
            <p className="text-sm text-muted-foreground">Create a team to see the structure.</p>
          ) : (
            teamsTree.map((team) => (
              <TeamPreviewCard key={team.id} team={team} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function HierarchyNode({ team, depth = 0 }: { team: UITeamUnitTree; depth?: number }) {
  return (
    <div>
      <div
        className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted/60"
        style={{ paddingLeft: `${8 + depth * 16}px` }}
      >
        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
        <span className="font-medium">{team.name}</span>
        <span className="text-xs text-muted-foreground">({team.members.length})</span>
      </div>
      {team.children.map((child) => (
        <HierarchyNode key={child.id} team={child} depth={depth + 1} />
      ))}
    </div>
  );
}

function TeamPreviewCard({ team }: { team: UITeamUnitTree }) {
  return (
    <div className="rounded-lg border border-border bg-muted/20 p-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-medium">{team.name}</p>
          <p className="text-xs text-muted-foreground">{team.team_type_label}</p>
        </div>
        <Badge variant={team.is_active ? "active" : "inactive"}>
          {team.is_active ? "Active" : "Inactive"}
        </Badge>
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        <span>{team.children.length} child teams</span>
        <span>{team.members.length} members</span>
      </div>
    </div>
  );
}

function InviteCodesTable({
  inviteCodes,
  isInviteCodesLoading,
  formatDate,
  isExpired,
}: {
  inviteCodes: InviteCodeItem[];
  isInviteCodesLoading: boolean;
  formatDate: (date: string) => string;
  isExpired: (date: string) => boolean;
}) {
  return (
    <div className="data-table-container">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[180px] text-center">Code</TableHead>
            <TableHead className="w-[140px] text-center">Role</TableHead>
            <TableHead className="w-[120px] text-center">Uses</TableHead>
            <TableHead className="w-[160px] text-center">Created</TableHead>
            <TableHead className="w-[160px] text-center">Expires</TableHead>
            <TableHead className="w-[120px] text-center">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isInviteCodesLoading ? (
            <GenericTableSkeleton columns={6} rows={3} />
          ) : inviteCodes.length === 0 ? (
            <EmptyRow colSpan={6} text="No invite codes yet." />
          ) : (
            inviteCodes.map((code) => (
              <TableRow key={code.code}>
                <TableCell>
                  <span className="rounded bg-muted px-2 py-1 font-mono text-xs">{code.code}</span>
                </TableCell>
                <TableCell><Badge variant="blue">{code.role}</Badge></TableCell>
                <TableCell className="text-muted-foreground">
                  {code.use_count}{code.max_uses !== null ? ` / ${code.max_uses}` : ""}
                </TableCell>
                <TableCell className="text-muted-foreground">{formatDate(code.created_at)}</TableCell>
                <TableCell className="text-muted-foreground">{formatDate(code.expires_at)}</TableCell>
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
  );
}

function InviteEmailsTable({
  inviteEmails,
  isInviteEmailsLoading,
  formatDate,
  statusVariant,
}: {
  inviteEmails: InviteEmailItem[];
  isInviteEmailsLoading: boolean;
  formatDate: (date: string) => string;
  statusVariant: (status: InviteEmailItem["status"]) => "active" | "inactive" | "gray";
}) {
  return (
    <div className="data-table-container">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[260px] text-center">Email</TableHead>
            <TableHead className="w-[140px] text-center">Role</TableHead>
            <TableHead className="w-[180px] text-center">Invited By</TableHead>
            <TableHead className="w-[150px] text-center">Created</TableHead>
            <TableHead className="w-[150px] text-center">Expires</TableHead>
            <TableHead className="w-[150px] text-center">Accepted</TableHead>
            <TableHead className="w-[120px] text-center">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isInviteEmailsLoading ? (
            <GenericTableSkeleton columns={7} rows={3} />
          ) : inviteEmails.length === 0 ? (
            <EmptyRow colSpan={7} text="No invite emails found." />
          ) : (
            inviteEmails.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.email}</TableCell>
                <TableCell><Badge variant="blue">{item.role.name}</Badge></TableCell>
                <TableCell className="text-muted-foreground">{item.invited_by.name}</TableCell>
                <TableCell className="text-muted-foreground">{formatDate(item.created_at)}</TableCell>
                <TableCell className="text-muted-foreground">{formatDate(item.expires_at)}</TableCell>
                <TableCell className="text-muted-foreground">
                  {item.accepted_at ? formatDate(item.accepted_at) : "-"}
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
  );
}

function PlaceholderPanel({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Users;
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-52 flex-col items-center justify-center rounded-lg border border-dashed border-border bg-muted/20 p-8 text-center">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-background text-muted-foreground ring-1 ring-border">
        <Icon className="h-5 w-5" />
      </div>
      <h2 className="text-sm font-semibold">{title}</h2>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

function MembersTableSkeleton() {
  return <GenericTableSkeleton columns={7} rows={5} />;
}

function GenericTableSkeleton({ columns, rows }: { columns: number; rows: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <TableRow key={rowIndex}>
          {Array.from({ length: columns }).map((__, columnIndex) => (
            <TableCell key={columnIndex}>
              <Skeleton className="h-5 w-full max-w-40 rounded" />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}

function EmptyRow({ colSpan, text }: { colSpan: number; text: string }) {
  return (
    <TableRow>
      <TableCell colSpan={colSpan} className="h-24 text-center text-muted-foreground">
        {text}
      </TableCell>
    </TableRow>
  );
}
