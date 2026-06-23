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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { TeamMember } from "./bulk-assign-dialog.presenter";

export interface SingleTransferContext {
  reason?: string;
}

export interface SingleTransferDialogPresenterProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  teamMembers: TeamMember[];
  leadName: string;
  onTransfer: (memberId: string, context?: SingleTransferContext) => void;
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

export function SingleTransferDialogPresenter({
  isOpen,
  onOpenChange,
  teamMembers,
  leadName,
  onTransfer,
  isTransferring = false,
}: SingleTransferDialogPresenterProps) {
  const [selectedMember, setSelectedMember] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const [reason, setReason] = useState("");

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

  const reset = () => {
    setSelectedMember("");
    setSearchValue("");
    setReason("");
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) reset();
    onOpenChange(open);
  };

  const handleTransfer = () => {
    if (!selectedMember) return;
    onTransfer(selectedMember, { reason: reason.trim() || undefined });
    reset();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ArrowRightLeft className="h-5 w-5" />
            Transfer Lead
          </DialogTitle>
          <DialogDescription>
            Move {leadName} to a new owner with an optional transfer reason.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4 md:grid-cols-5">
          <section className="space-y-4 md:col-span-3">
            <div>
              <p className="text-xs font-semibold uppercase text-muted-foreground">Transfer To</p>
              <h3 className="text-sm font-semibold text-foreground">Choose new owner</h3>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                placeholder="Search user, role, team..."
                className="h-9 pl-9"
              />
            </div>

            <div className="max-h-64 space-y-2 overflow-y-auto">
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

            <div className="rounded-lg border border-border bg-white p-3">
              <div className="flex items-start gap-3">
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                  {selectedTarget ? getInitials(selectedTarget.name) : <UserRound className="h-4 w-4" />}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">
                    {selectedTarget?.name ?? "Select a new owner"}
                  </p>
                  <p className="truncate text-xs capitalize text-muted-foreground">
                    {selectedTarget?.role ?? "Transfer target"}
                  </p>
                  {selectedTarget?.teamPath && (
                    <p className="mt-1 text-xs text-muted-foreground">{selectedTarget.teamPath}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
              <div className="flex gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>Add a reason when ownership is moving because of territory, team, or workload.</span>
              </div>
            </div>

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
          </aside>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={isTransferring}>
            Cancel
          </Button>
          <Button type="button" onClick={handleTransfer} disabled={isTransferring || !selectedMember}>
            {isTransferring ? "Transferring..." : "Transfer Lead"}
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
