"use client";

import {
  Building2,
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
  onInviteClick?:        () => void;
  onCreateTeamClick?:    () => void;
  onCreateCodeClick?:    () => void;
  onAddMemberClick?:     (teamId: string) => void;
  onEditTeamClick?:      (teamId: string) => void;
  onDeleteTeamClick?:    (teamId: string) => void;
  isDeletingTeam:        boolean;
  onChangeMemberRoleClick?: (teamMemberId: string) => void;
  onChangeMemberStatus?:    (teamMemberId: string, payload: ChangeTeamMemberStatusPayload) => void;
  onDeleteMember?:          (teamMemberId: string) => void;
  onRemoveMemberFromTeam?:  (member: UIMember) => void;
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
  const showMemberActions = Boolean(
    onChangeMemberRoleClick ||
      onChangeMemberStatus ||
      onRemoveMemberFromTeam ||
      onDeleteMember
  );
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
          <TeamTabTrigger value="teams" icon={GitBranch} label="Teams" count={teams.length} />
          <TeamTabTrigger value="members" icon={Users} label="Members" count={totalMembers} />
          <TeamTabTrigger value="inviteEmails" icon={Mail} label="Emails" count={inviteEmails.length} />
          {/* Invitations tab will be re-enabled later as the last tab. */}
          {/* <TeamTabTrigger value="invitations" icon={Mail} label="Invitations" count={inviteCodes.length} /> */}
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
                  {showMemberActions && <TableHead className="w-[100px] text-center">Action</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {isMembersLoading ? (
                  <GenericTableSkeleton columns={showMemberActions ? 7 : 6} rows={5} />
                ) : members.length === 0 ? (
                  <EmptyRow
                    colSpan={showMemberActions ? 7 : 6}
                    text={searchTerm ? `No members match "${searchTerm}".` : "No members found."}
                  />
                ) : (
                  members.map((member) => (
                    <TeamRowWithAction
                      key={member.user.id}
                      member={member}
                      assignedTeamName={memberAssignments[member.user.id]?.teamName ?? null}
                      showActions={showMemberActions}
                      onChangeRole={onChangeMemberRoleClick ? () => onChangeMemberRoleClick(member.team_id) : undefined}
                      onToggleStatus={
                        onChangeMemberStatus
                          ? () =>
                              onChangeMemberStatus(member.team_id, {
                                is_active: !member.team_is_active,
                              })
                          : undefined
                      }
                      onRemoveFromTeam={onRemoveMemberFromTeam ? () => onRemoveMemberFromTeam(member) : undefined}
                      onDeleteMember={onDeleteMember ? () => onDeleteMember(member.team_id) : undefined}
                    />
                  ))
                )}
              </TableBody>
            </Table>
          </div>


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

          <TeamHierarchyPanel teamsTree={teamsTree} isLoading={isTeamsLoading} />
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
  onInviteClick?: () => void;
  onCreateTeamClick?: () => void;
  onCreateCodeClick?: () => void;
}) {
  if (activeTab === "teams") {
    if (!onCreateTeamClick) return null;

    return (
      <Button type="button" className="h-9 rounded-lg" onClick={onCreateTeamClick}>
        <Plus className="mr-2 h-4 w-4" />
        Create Team
      </Button>
    );
  }

  if (activeTab === "invitations") {
    if (!onCreateCodeClick) return null;

    return (
      <Button type="button" className="h-9 rounded-lg" onClick={onCreateCodeClick}>
        <Plus className="mr-2 h-4 w-4" />
        Create Code
      </Button>
    );
  }

  if (!onInviteClick) return null;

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
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
    <div className="flex min-h-[92px] items-center gap-5 rounded-lg border border-border bg-card py-4 pl-8 pr-5">
      <div className={`ml-1 grid h-12 w-12 shrink-0 place-items-center rounded-lg ${toneClass}`}>
        <Icon className="block h-5 w-5" strokeWidth={2.25} />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-muted-foreground">{label}</p>
        <p className="text-2xl font-semibold leading-tight text-foreground">{value}</p>
        <p className="truncate text-sm text-muted-foreground">{helper}</p>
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
  showActions = true,
  onChangeRole,
  onToggleStatus,
  onRemoveFromTeam,
  onDeleteMember,
}: {
  member: UIMember;
  assignedTeamName: string | null;
  showActions?: boolean;
  onChangeRole?: () => void;
  onToggleStatus?: () => void;
  onRemoveFromTeam?: () => void;
  onDeleteMember?: () => void;
}) {
  return (
    <TeamRowPresenter member={member}>
      <TableCell className="w-[180px] text-center text-sm text-muted-foreground">
        {assignedTeamName ?? "Unassigned"}
      </TableCell>
      {showActions && (
        <TableCell className="w-[100px] text-center">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              {onChangeRole && (
                <DropdownMenuItem onClick={onChangeRole}>
                  Change Role
                </DropdownMenuItem>
              )}
              {onToggleStatus && (
                <DropdownMenuItem onClick={onToggleStatus}>
                  {member.team_is_active ? "Suspend Member" : "Activate Member"}
                </DropdownMenuItem>
              )}
              {onRemoveFromTeam && (
                <DropdownMenuItem disabled={!assignedTeamName} onClick={onRemoveFromTeam}>
                  Remove from {assignedTeamName ?? "Team"}
                </DropdownMenuItem>
              )}
              {onDeleteMember && (
                <DropdownMenuItem variant="destructive" onClick={onDeleteMember}>
                  Delete Membership
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </TableCell>
      )}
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
  onAddMemberClick?: (teamId: string) => void;
  onEditTeamClick?: (teamId: string) => void;
  onDeleteTeamClick?: (teamId: string) => void;
  isDeletingTeam: boolean;
}) {
  const showActions = Boolean(onAddMemberClick || onEditTeamClick || onDeleteTeamClick);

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
            {showActions && <TableHead className="w-[100px] text-center">Action</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <GenericTableSkeleton columns={showActions ? 6 : 5} rows={5} />
          ) : teams.length === 0 ? (
            <EmptyRow colSpan={showActions ? 6 : 5} text="No teams found." />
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
                {showActions && (
                  <TableCell className="w-[100px] text-center">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button type="button" variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-40">
                        {onEditTeamClick && (
                          <DropdownMenuItem onClick={() => onEditTeamClick(team.id)}>
                            Edit Team
                          </DropdownMenuItem>
                        )}
                        {onAddMemberClick && (
                          <DropdownMenuItem onClick={() => onAddMemberClick(team.id)}>
                            <UserPlus className="h-4 w-4" />
                            Add Member
                          </DropdownMenuItem>
                        )}
                        {onDeleteTeamClick && (
                          <DropdownMenuItem
                            variant="destructive"
                            disabled={isDeletingTeam}
                            onClick={() => onDeleteTeamClick(team.id)}
                          >
                            Delete Team
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                )}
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
    <div className="rounded-lg border border-border bg-card p-4">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold">Structure Preview</h2>
            <p className="text-xs text-muted-foreground">Visual team hierarchy from the tree API.</p>
          </div>
          <Badge variant="gray">{teamsTree.length} root</Badge>
        </div>
        <OrgChartPreview teamsTree={teamsTree} isLoading={isLoading} />
    </div>
  );
}

function OrgChartPreview({
  teamsTree,
  isLoading,
}: {
  teamsTree: UITeamUnitTree[];
  isLoading: boolean;
}) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="mx-auto h-14 w-48 rounded-lg" />
        <div className="flex justify-center gap-4">
          <Skeleton className="h-16 w-44 rounded-lg" />
          <Skeleton className="h-16 w-44 rounded-lg" />
          <Skeleton className="h-16 w-44 rounded-lg" />
        </div>
      </div>
    );
  }

  if (teamsTree.length === 0) {
    return <p className="text-sm text-muted-foreground">Create a team to see the structure.</p>;
  }

  const chart = buildOrgChartLayout(teamsTree);
  const nodes = flattenOrgChartNodes(chart.root);
  const links = nodes.flatMap((node) =>
    node.children.map((child) => ({
      id: `${node.id}-${child.id}`,
      parent: node,
      child,
    }))
  );

  return (
    <div className="overflow-x-auto pb-2">
      <div
        className="relative mx-auto min-w-[920px] py-1"
        style={{ width: chart.width, height: chart.height }}
      >
        <svg
          className="pointer-events-none absolute inset-0"
          width={chart.width}
          height={chart.height}
          aria-hidden="true"
        >
          {links.map(({ id, parent, child }) => {
            const parentBottom = parent.y + ORG_CHART_CARD_HEIGHT;
            const childTop = child.y;
            const midY = parentBottom + (childTop - parentBottom) / 2;

            return (
              <path
                key={id}
                d={`M ${parent.x} ${parentBottom} V ${midY} H ${child.x} V ${childTop}`}
                fill="none"
                stroke="#cbd5e1"
                strokeWidth="1"
              />
            );
          })}
        </svg>

        {nodes.map((node) => (
          <div
            key={node.id}
            className="absolute"
            style={{
              left: node.x - ORG_CHART_CARD_WIDTH / 2,
              top:  node.y,
            }}
          >
            <OrgChartBox label={node.label} helper={node.helper} tone={node.tone} />
          </div>
        ))}
      </div>
    </div>
  );
}

function OrgChartBox({
  label,
  helper,
  tone,
}: {
  label: string;
  helper: string;
  tone: "primary" | "department" | "team";
}) {
  const iconClass = {
    primary:    "bg-primary/10 text-primary",
    department: "bg-blue-50 text-blue-700",
    team:       "bg-purple-50 text-purple-700",
  }[tone];

  return (
    <div className="relative z-10 flex min-h-16 w-44 items-center gap-3 rounded-lg border border-border bg-background px-3 py-2 shadow-sm">
      <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${iconClass}`}>
        <GitBranch className="h-4 w-4" />
      </div>
      <div className="min-w-0 text-left">
        <p className="truncate text-xs font-semibold text-foreground">{label}</p>
        <p className="truncate text-[11px] text-muted-foreground">{helper}</p>
      </div>
    </div>
  );
}

const ORG_CHART_CARD_WIDTH = 176;
const ORG_CHART_CARD_HEIGHT = 64;
const ORG_CHART_GAP_X = 48;
const ORG_CHART_GAP_Y = 72;

type OrgChartLayoutNode = {
  id: string;
  label: string;
  helper: string;
  tone: "primary" | "department" | "team";
  width: number;
  x: number;
  y: number;
  children: OrgChartLayoutNode[];
};

function buildOrgChartLayout(teamsTree: UITeamUnitTree[]) {
  const root: OrgChartLayoutNode = {
    id: "organization-root",
    label: "Organization",
    helper: `${teamsTree.length} root team${teamsTree.length === 1 ? "" : "s"}`,
    tone: "primary",
    width: ORG_CHART_CARD_WIDTH,
    x: 0,
    y: 0,
    children: teamsTree.map((team) => buildOrgChartNode(team, 0)),
  };

  root.width = Math.max(
    ORG_CHART_CARD_WIDTH,
    sumChildWidths(root.children)
  );

  assignOrgChartPositions(root, 0, 0);

  const nodes = flattenOrgChartNodes(root);
  const maxX = Math.max(...nodes.map((node) => node.x + ORG_CHART_CARD_WIDTH / 2));
  const maxY = Math.max(...nodes.map((node) => node.y + ORG_CHART_CARD_HEIGHT));

  return {
    root,
    width: Math.max(920, maxX),
    height: maxY + 8,
  };
}

function buildOrgChartNode(team: UITeamUnitTree, depth: number): OrgChartLayoutNode {
  const children = team.children.map((child) => buildOrgChartNode(child, depth + 1));

  return {
    id: team.id,
    label: team.name,
    helper: `${team.members.length} member${team.members.length === 1 ? "" : "s"}`,
    tone: depth === 0 ? "department" : "team",
    width: Math.max(ORG_CHART_CARD_WIDTH, sumChildWidths(children)),
    x: 0,
    y: 0,
    children,
  };
}

function sumChildWidths(children: OrgChartLayoutNode[]) {
  if (children.length === 0) return ORG_CHART_CARD_WIDTH;

  return children.reduce((total, child) => total + child.width, 0) +
    ORG_CHART_GAP_X * (children.length - 1);
}

function assignOrgChartPositions(node: OrgChartLayoutNode, left: number, depth: number) {
  node.x = left + node.width / 2;
  node.y = depth * (ORG_CHART_CARD_HEIGHT + ORG_CHART_GAP_Y);

  let childLeft = left;
  node.children.forEach((child) => {
    assignOrgChartPositions(child, childLeft, depth + 1);
    childLeft += child.width + ORG_CHART_GAP_X;
  });
}

function flattenOrgChartNodes(node: OrgChartLayoutNode): OrgChartLayoutNode[] {
  return [node, ...node.children.flatMap((child) => flattenOrgChartNodes(child))];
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
