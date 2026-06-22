"use client";

import { useMemo, useState } from "react";
import { ArrowRightLeft, Check, Search, UserRound, UsersRound } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useBulkLeadAction, useLeads } from "@/hooks/use-lead";
import { useMembers } from "@/hooks/use-member";
import { useTeamsTree } from "@/hooks/use-team";
import { cn } from "@/lib/utils";
import { useOrgStore } from "@/stores/org-store";
import type { UITeamUnitTree, UITeamTreeMember, UILeadListItem, UIMember } from "@/types";

type TransferType = "same_team" | "same_department" | "cross_department" | "unknown";

interface TransferTargetMember {
  user_id: string;
  name: string;
  email: string;
  role_name: string;
  team_id: string | null;
  team_name: string;
  team_path: string;
  team_path_ids: string[];
  membership_id: string;
  is_active: boolean;
}

const TRANSFER_REASONS = [
  "User on leave",
  "Workload balancing",
  "Missed follow-up recovery",
  "Wrong department",
  "Wrong region / branch",
  "Customer request",
  "Manager reassignment",
  "Other",
];

export function LeadTransferContainer() {
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId = activeOrg?.id ?? "";

  const teamsTreeQuery = useTeamsTree(orgId);
  const membersQuery = useMembers(orgId);
  const bulkTransfer = useBulkLeadAction(orgId);

  const [fromUserId, setFromUserId] = useState<string | null>(null);
  const [toUserId, setToUserId] = useState<string | null>(null);
  const [fromSearch, setFromSearch] = useState("");
  const [toSearch, setToSearch] = useState("");
  const [leadSearch, setLeadSearch] = useState("");
  const [selectedLeadIds, setSelectedLeadIds] = useState<Record<string, boolean>>({});
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");

  const transferMembers = useMemo(() => {
    const treeMembers = flattenTransferMembers(teamsTreeQuery.data?.tree ?? []);

    if (treeMembers.length > 0) {
      return dedupeTransferMembers(treeMembers);
    }

    return (membersQuery.data?.members ?? []).map(memberToTransferTarget);
  }, [membersQuery.data?.members, teamsTreeQuery.data?.tree]);

  const fromMember = transferMembers.find((member) => member.user_id === fromUserId) ?? null;
  const toMember = transferMembers.find((member) => member.user_id === toUserId) ?? null;
  const transferType = getTransferType(fromMember, toMember);
  const isReasonRequired = transferType === "cross_department" || reason === "Other";

  const leadsQuery = useLeads(
    orgId,
    fromUserId ? { assigned_to: fromUserId, page: 1, limit: 100 } : undefined,
    { enabled: !!orgId && !!fromUserId }
  );

  const ownerLeads = leadsQuery.data?.leads ?? [];
  const visibleLeads = useMemo(() => {
    const query = leadSearch.trim().toLowerCase();
    if (!query) return ownerLeads;

    return ownerLeads.filter((lead) =>
      [
        lead.title,
        lead.contact_name,
        lead.contact_email,
        lead.contact_company,
        lead.contact_phone,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query))
    );
  }, [leadSearch, ownerLeads]);

  const selectedIds = Object.keys(selectedLeadIds).filter((id) => selectedLeadIds[id]);
  const allVisibleSelected = visibleLeads.length > 0 && visibleLeads.every((lead) => selectedLeadIds[lead.id]);

  const handleFromSelect = (memberId: string) => {
    setFromUserId(memberId);
    setSelectedLeadIds({});
    if (memberId === toUserId) setToUserId(null);
  };

  const handleLeadToggle = (leadId: string, checked: boolean) => {
    setSelectedLeadIds((current) => ({ ...current, [leadId]: checked }));
  };

  const handleSelectAllVisible = (checked: boolean) => {
    setSelectedLeadIds((current) => {
      const next = { ...current };
      visibleLeads.forEach((lead) => {
        next[lead.id] = checked;
      });
      return next;
    });
  };

  const handleTransfer = async () => {
    if (!fromMember) {
      toast.error("Select the current owner first.");
      return;
    }

    if (!toMember) {
      toast.error("Select the new owner.");
      return;
    }

    if (fromMember.user_id === toMember.user_id) {
      toast.error("Current owner and new owner cannot be the same.");
      return;
    }

    if (selectedIds.length === 0) {
      toast.error("Select at least one lead to transfer.");
      return;
    }

    if (isReasonRequired && !reason.trim()) {
      toast.error("Reason is required for this transfer.");
      return;
    }

    try {
      await bulkTransfer.mutateAsync({
        lead_ids: selectedIds,
        action: "assign",
        assigned_to: toMember.user_id,
        transfer_reason: reason.trim() || undefined,
        transfer_note: note.trim() || undefined,
      });

      setSelectedLeadIds({});
      setReason("");
      setNote("");
    } catch {
      // Error toast is handled by the mutation hook.
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Transfer Leads</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Move selected leads from one owner to another using the team hierarchy.
          </p>
        </div>
        <Badge variant={transferTypeVariant(transferType)} className="h-fit rounded-md px-3 py-1.5 capitalize">
          {transferTypeLabel(transferType)}
        </Badge>
      </div>

      <div
        className="overflow-x-auto"
        style={{
          display: "grid",
          gridTemplateColumns: "280px minmax(520px, 1fr) 320px",
          gap: "1rem",
          alignItems: "start",
        }}
      >
        <div>
          <TransferOwnerPanel
            title="Transfer From"
            searchValue={fromSearch}
            onSearchChange={setFromSearch}
            members={filterTransferMembers(transferMembers, fromSearch)}
            selectedMember={fromMember}
            disabledMemberId={toUserId}
            onSelect={handleFromSelect}
          />
        </div>

        <section className="min-h-[560px] rounded-lg border border-border bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-foreground">Leads</h2>
              <p className="text-xs text-muted-foreground">
                {fromMember ? `${ownerLeads.length} lead${ownerLeads.length === 1 ? "" : "s"} owned by ${fromMember.name}` : "Select a current owner to load leads."}
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={leadSearch}
                  onChange={(event) => setLeadSearch(event.target.value)}
                  placeholder="Search leads..."
                  className="h-9 pl-9"
                  disabled={!fromMember}
                />
              </div>
              <label className="flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-sm">
                <Checkbox
                  checked={allVisibleSelected}
                  onCheckedChange={(value) => handleSelectAllVisible(Boolean(value))}
                  disabled={visibleLeads.length === 0}
                />
                Select all
              </label>
            </div>
          </div>

          <div className="flex items-center justify-between border-b border-border bg-muted/30 px-4 py-2 text-xs text-muted-foreground">
            <span>{selectedIds.length} selected</span>
            <span>{visibleLeads.length} shown</span>
          </div>

          <div className="max-h-[470px] overflow-y-auto p-3">
            {!fromMember ? (
              <EmptyTransferState icon={UserRound} text="Please select a user from Transfer From to load leads." />
            ) : leadsQuery.isLoading ? (
              <EmptyTransferState icon={ArrowRightLeft} text="Loading leads..." />
            ) : visibleLeads.length === 0 ? (
              <EmptyTransferState icon={UsersRound} text="No leads found for this owner." />
            ) : (
              <div className="space-y-2">
                {visibleLeads.map((lead) => (
                  <TransferLeadRow
                    key={lead.id}
                    lead={lead}
                    checked={!!selectedLeadIds[lead.id]}
                    onCheckedChange={(checked) => handleLeadToggle(lead.id, checked)}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="min-h-[560px] rounded-lg border border-border bg-white shadow-sm">
          <TransferOwnerPanel
            title="Transfer To"
            searchValue={toSearch}
            onSearchChange={setToSearch}
            members={filterTransferMembers(transferMembers, toSearch)}
            selectedMember={toMember}
            disabledMemberId={fromUserId}
            onSelect={setToUserId}
            compact
          />

          <div className="border-t border-border p-4">
            <h3 className="text-sm font-semibold text-foreground">Transfer Context</h3>
            <div className="mt-3 space-y-3 text-xs">
              <PathSummary label="From" member={fromMember} />
              <PathSummary label="To" member={toMember} />
              {transferType === "cross_department" && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-800">
                  This transfer moves leads across departments. Reason is required.
                </div>
              )}
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Reason</label>
                <select
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-input bg-white px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value="">Select reason</option>
                  {TRANSFER_REASONS.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground">Note</label>
                <Textarea
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Add transfer context..."
                  className="mt-1 min-h-20 resize-none"
                />
              </div>

              <Button
                type="button"
                className="h-11 w-full rounded-lg"
                onClick={handleTransfer}
                disabled={bulkTransfer.isProcessing}
              >
                <ArrowRightLeft className="mr-2 h-4 w-4" />
                {bulkTransfer.isProcessing ? "Transferring..." : `Transfer ${selectedIds.length} Lead${selectedIds.length === 1 ? "" : "s"}`}
              </Button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function TransferOwnerPanel({
  title,
  searchValue,
  onSearchChange,
  members,
  selectedMember,
  disabledMemberId,
  onSelect,
  compact = false,
}: {
  title: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  members: TransferTargetMember[];
  selectedMember: TransferTargetMember | null;
  disabledMemberId: string | null;
  onSelect: (memberId: string) => void;
  compact?: boolean;
}) {
  return (
    <section className={cn("rounded-lg border border-border bg-white shadow-sm", compact ? "border-x-0 border-t-0 shadow-none" : "min-h-[560px]")}> 
      <div className="border-b border-border p-4">
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        <div className="relative mt-3">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search user..."
            className="h-9 pl-9"
          />
        </div>
      </div>

      <div className={cn("overflow-y-auto p-3", compact ? "max-h-56" : "max-h-[350px]")}> 
        {members.length === 0 ? (
          <div className="py-8 text-center text-sm text-muted-foreground">No users found.</div>
        ) : (
          <div className="space-y-2">
            {members.map((member) => {
              const isSelected = selectedMember?.user_id === member.user_id;
              const isDisabled = disabledMemberId === member.user_id || !member.is_active;

              return (
                <button
                  key={`${member.user_id}-${member.membership_id}`}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => onSelect(member.user_id)}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 rounded-lg border p-3 text-left transition-colors",
                    isSelected ? "border-primary bg-primary/5" : "border-border hover:border-primary/40 hover:bg-muted/40",
                    isDisabled && "cursor-not-allowed opacity-50"
                  )}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                      {getInitials(member.name)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{member.name}</p>
                      <p className="truncate text-xs capitalize text-muted-foreground">{member.role_name || "Team Member"}</p>
                      <p className="truncate text-[11px] text-muted-foreground">{member.team_path}</p>
                    </div>
                  </div>
                  {isSelected && <Check className="h-4 w-4 shrink-0 text-primary" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {!compact && (
        <div className="border-t border-border p-4">
          <SelectedMemberSummary member={selectedMember} fallback="Selected current owner" />
        </div>
      )}
    </section>
  );
}

function TransferLeadRow({
  lead,
  checked,
  onCheckedChange,
}: {
  lead: UILeadListItem;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-muted/30">
      <Checkbox checked={checked} onCheckedChange={(value) => onCheckedChange(Boolean(value))} className="mt-1" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate text-sm font-medium text-foreground">{lead.title}</p>
          <Badge variant="blue" className="rounded-md px-2 py-0.5 capitalize">{lead.status}</Badge>
          {lead.priority && <Badge variant={lead.priority === "hot" ? "orange" : "gray"} className="rounded-md px-2 py-0.5 capitalize">{lead.priority}</Badge>}
        </div>
        <p className="mt-1 truncate text-xs text-muted-foreground">
          {[lead.contact_name, lead.contact_company, lead.contact_phone].filter(Boolean).join(" | ") || "No contact details"}
        </p>
      </div>
    </label>
  );
}

function SelectedMemberSummary({ member, fallback }: { member: TransferTargetMember | null; fallback: string }) {
  if (!member) {
    return (
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <div className="grid h-9 w-9 place-items-center rounded-full bg-muted font-semibold">U</div>
        {fallback}
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
        {getInitials(member.name)}
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-foreground">{member.name}</p>
        <p className="truncate text-xs capitalize text-muted-foreground">{member.role_name}</p>
        <p className="mt-1 text-xs text-muted-foreground">{member.team_path}</p>
      </div>
    </div>
  );
}

function PathSummary({ label, member }: { label: string; member: TransferTargetMember | null }) {
  return (
    <div>
      <p className="font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 font-medium text-foreground">{member?.name ?? "Not selected"}</p>
      <p className="mt-0.5 text-muted-foreground">{member?.team_path ?? "-"}</p>
    </div>
  );
}

function EmptyTransferState({ icon: Icon, text }: { icon: typeof UserRound; text: string }) {
  return (
    <div className="flex min-h-72 flex-col items-center justify-center text-center text-muted-foreground">
      <div className="mb-3 grid h-10 w-10 place-items-center rounded-lg bg-muted">
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-sm">{text}</p>
    </div>
  );
}

function flattenTransferMembers(
  teams: UITeamUnitTree[],
  parentPath: string[] = [],
  parentPathIds: string[] = []
): TransferTargetMember[] {
  return teams.flatMap((team) => {
    const path = [...parentPath, team.name];
    const pathIds = [...parentPathIds, team.id];

    const members = team.members.map((member) => teamTreeMemberToTransferTarget(member, team, path, pathIds));

    return [
      ...members,
      ...flattenTransferMembers(team.children, path, pathIds),
    ];
  });
}

function teamTreeMemberToTransferTarget(
  member: UITeamTreeMember,
  team: UITeamUnitTree,
  path: string[],
  pathIds: string[]
): TransferTargetMember {
  return {
    user_id: member.user.id,
    name: member.user.name,
    email: member.user.email,
    role_name: member.role.name,
    team_id: team.id,
    team_name: team.name,
    team_path: path.join(" / "),
    team_path_ids: pathIds,
    membership_id: member.membership_id,
    is_active: member.is_active,
  };
}

function memberToTransferTarget(member: UIMember): TransferTargetMember {
  return {
    user_id: member.user.id,
    name: member.user.name,
    email: member.user.email,
    role_name: member.role.name,
    team_id: null,
    team_name: "Organization",
    team_path: "Organization",
    team_path_ids: [],
    membership_id: member.team_id,
    is_active: member.team_is_active && member.user.is_active,
  };
}

function dedupeTransferMembers(members: TransferTargetMember[]) {
  const seen = new Set<string>();

  return members.filter((member) => {
    if (seen.has(member.user_id)) return false;
    seen.add(member.user_id);
    return true;
  });
}

function filterTransferMembers(members: TransferTargetMember[], search: string) {
  const query = search.trim().toLowerCase();
  if (!query) return members;

  return members.filter((member) =>
    [member.name, member.email, member.role_name, member.team_path]
      .filter(Boolean)
      .some((value) => value.toLowerCase().includes(query))
  );
}

function getTransferType(from: TransferTargetMember | null, to: TransferTargetMember | null): TransferType {
  if (!from || !to) return "unknown";
  if (from.team_id && from.team_id === to.team_id) return "same_team";

  const fromRoot = from.team_path_ids[0] ?? from.team_path.split(" / ")[0];
  const toRoot = to.team_path_ids[0] ?? to.team_path.split(" / ")[0];

  if (fromRoot && toRoot && fromRoot === toRoot) return "same_department";
  return "cross_department";
}

function transferTypeLabel(type: TransferType) {
  const labels: Record<TransferType, string> = {
    same_team: "Same team",
    same_department: "Same department",
    cross_department: "Cross department",
    unknown: "Select users",
  };

  return labels[type];
}

function transferTypeVariant(type: TransferType): "green" | "blue" | "amber" | "gray" {
  if (type === "same_team") return "green";
  if (type === "same_department") return "blue";
  if (type === "cross_department") return "amber";
  return "gray";
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}