"use client";

import { useMemo, useState } from "react";
import { Check, Search, UserPlus } from "lucide-react";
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

export interface TeamMember {
  id: string;
  name: string;
  role?: string;
  teamPath?: string;
}

export interface BulkAssignDialogPresenterProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  teamMembers: TeamMember[];
  selectedCount: number;
  onAssign: (memberId: string | null) => void;
  isAssigning?: boolean;
}

export function BulkAssignDialogPresenter({
  isOpen,
  onOpenChange,
  teamMembers,
  selectedCount,
  onAssign,
  isAssigning = false,
}: BulkAssignDialogPresenterProps) {
  const [selectedMember, setSelectedMember] = useState<string | null>(null);
  const [searchValue, setSearchValue] = useState("");

  const filteredMembers = useMemo(() => {
    const query = searchValue.trim().toLowerCase();
    if (!query) return teamMembers;

    return teamMembers.filter((member) =>
      [member.name, member.role, member.teamPath]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query))
    );
  }, [searchValue, teamMembers]);

  const reset = () => {
    setSelectedMember(null);
    setSearchValue("");
  };

  const handleAssign = () => {
    onAssign(selectedMember);
    reset();
  };

  const handleCancel = () => {
    reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5" />
            Assign Leads
          </DialogTitle>
          <DialogDescription>
            Assign {selectedCount} selected lead{selectedCount !== 1 ? "s" : ""} to an owner.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder="Search user, role, team..."
              className="h-10 pl-9"
            />
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            <AssignOption
              title="Unassigned"
              subtitle="Remove assignment from selected leads"
              initials="U"
              selected={selectedMember === null}
              onClick={() => setSelectedMember(null)}
            />

            {filteredMembers.map((member) => (
              <AssignOption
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
              <div className="text-center py-8 text-muted-foreground">
                <p className="text-sm">No users found</p>
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={handleCancel} disabled={isAssigning}>
            Cancel
          </Button>
          <Button type="button" onClick={handleAssign} disabled={isAssigning}>
            {isAssigning ? "Assigning..." : `Assign ${selectedCount} Lead${selectedCount === 1 ? "" : "s"}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AssignOption({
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
        "w-full flex items-center justify-between gap-3 rounded-lg border p-3 text-left transition-colors",
        selected ? "border-primary bg-primary/5" : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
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