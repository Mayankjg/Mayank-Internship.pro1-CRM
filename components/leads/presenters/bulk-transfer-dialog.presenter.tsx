"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, ArrowRightLeft, Check, Search, UserRound } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { TeamMember } from "./bulk-assign-dialog.presenter";

export interface BulkTransferContext {
  transfer_reason?: string;
  transfer_note?: string;
}

export interface BulkTransferDialogPresenterProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  teamMembers: TeamMember[];
  selectedCount: number;
  onTransfer: (memberId: string | null, context?: BulkTransferContext) => void;
  isTransferring?: boolean;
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

export function BulkTransferDialogPresenter({
  isOpen,
  onOpenChange,
  teamMembers,
  selectedCount,
  onTransfer,
  isTransferring = false,
}: BulkTransferDialogPresenterProps) {
  const [selectedMember, setSelectedMember] = useState<string | null>(null);
  const [searchValue, setSearchValue] = useState("");
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");

  const filteredMembers = useMemo(() => {
    const query = searchValue.trim().toLowerCase();
    if (!query) return teamMembers;

    return teamMembers.filter((member) =>
      [member.name, member.role, member.teamPath]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query))
    );
  }, [searchValue, teamMembers]);

  const selectedTarget = teamMembers.find((member) => member.id === selectedMember) ?? null;
  const isOtherReason = reason === "Other";

  const reset = () => {
    setSelectedMember(null);
    setSearchValue("");
    setReason("");
    setNote("");
  };

  const handleTransfer = () => {
    onTransfer(selectedMember, {
      transfer_reason: reason.trim() || undefined,
      transfer_note: note.trim() || undefined,
    });
    reset();
  };

  const handleCancel = () => {
    reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] w-full max-w-5xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ArrowRightLeft className="h-5 w-5" />
            Transfer Leads
          </DialogTitle>
          <DialogDescription>
            Move {selectedCount} selected lead{selectedCount !== 1 ? "s" : ""} from current owner to a new owner.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <div className="grid gap-4 md:grid-cols-5">
            <section className="space-y-4 md:col-span-3">
              <div className="rounded-lg border border-border bg-muted/20 p-3">
                <p className="text-xs font-semibold uppercase text-muted-foreground">Transfer From</p>
                <div className="mt-3 flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                    {selectedCount}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Selected leads</p>
                    <p className="text-xs text-muted-foreground">Current owners may vary</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground">Transfer To</p>
                  <h3 className="text-sm font-semibold text-foreground">Choose new owner</h3>
                </div>
                <Badge variant="blue" className="rounded-md">{selectedCount} selected</Badge>
              </div>

              <div className="relative mt-3">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchValue}
                  onChange={(event) => setSearchValue(event.target.value)}
                  placeholder="Search user, role, team..."
                  className="h-9 pl-9"
                />
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto">
                <TransferOption
                  title="Unassigned"
                  subtitle="Remove assignment from selected leads"
                  initials="U"
                  selected={selectedMember === null}
                  onClick={() => setSelectedMember(null)}
                />

                {filteredMembers.map((member) => (
                  <TransferOption
                    key={member.id}
                    title={member.name}
                    subtitle={member.role || "Team Member"}
                    helper={member.teamPath}
                    initials={getInitials(member.name)}
                    selected={selectedMember === member.id}
                    onClick={() => setSelectedMember(member.id)}
                  />
                ))}

                {filteredMembers.length === 0 && (
                  <div className="rounded-lg border border-dashed border-border py-8 text-center text-sm text-muted-foreground">
                    No users match your search.
                  </div>
                )}
              </div>
            </section>

            <aside className="space-y-3 md:col-span-2">
              <p className="text-xs font-semibold uppercase text-muted-foreground">Transfer Context</p>

              <div className="mt-3 rounded-lg border border-border bg-white p-3">
                <div className="flex items-start gap-3">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                    {selectedTarget ? getInitials(selectedTarget.name) : selectedMember === null ? "U" : <UserRound className="h-4 w-4" />}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {selectedTarget?.name ?? "Unassigned"}
                    </p>
                    <p className="truncate text-xs capitalize text-muted-foreground">
                      {selectedTarget?.role ?? "New owner"}
                    </p>
                    {selectedTarget?.teamPath && (
                      <p className="mt-1 text-xs text-muted-foreground">{selectedTarget.teamPath}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                <div className="flex gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>Add a reason for ownership movement, especially cross-team or department transfers.</span>
                </div>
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
                  <label className="text-xs font-medium text-muted-foreground">
                    Note {isOtherReason ? "required" : "optional"}
                  </label>
                  <Textarea
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="Add transfer context..."
                    className="mt-1 min-h-20 resize-none"
                  />
                </div>
              </div>
            </aside>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={handleCancel} disabled={isTransferring}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleTransfer}
            disabled={isTransferring || (isOtherReason && !note.trim())}
          >
            {isTransferring ? "Transferring..." : `Transfer ${selectedCount} Lead${selectedCount === 1 ? "" : "s"}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function TransferOption({
  title,
  subtitle,
  helper,
  initials,
  selected,
  onClick,
}: {
  title: string;
  subtitle: string;
  helper?: string;
  initials: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center justify-between gap-3 rounded-lg border p-3 text-left transition-colors",
        selected ? "border-primary bg-primary/5" : "border-border hover:border-primary/40 hover:bg-muted/40"
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
          {initials}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">{title}</p>
          <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
          {helper && <p className="truncate text-[11px] text-muted-foreground">{helper}</p>}
        </div>
      </div>
      {selected && <Check className="h-4 w-4 shrink-0 text-primary" />}
    </button>
  );
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}