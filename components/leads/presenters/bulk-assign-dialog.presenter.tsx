"use client";

import { useState } from "react";
import { UserPlus, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface TeamMember {
  id: string;
  name: string;
  role?: string;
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

  const handleAssign = () => {
    onAssign(selectedMember);
    setSelectedMember(null);
  };

  const handleCancel = () => {
    setSelectedMember(null);
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="w-5 h-5" />
            Assign Leads
          </DialogTitle>
          <DialogDescription>
            Assign {selectedCount} selected lead{selectedCount !== 1 ? "s" : ""} to a team member
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2 py-4">
          {/* Unassign option */}
          <button
            onClick={() => setSelectedMember(null)}
            className={cn(
              "w-full flex items-center justify-between p-3 rounded-lg border transition-colors",
              selectedMember === null
                ? "border-primary bg-primary/5"
                : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
            )}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                <UserPlus className="w-5 h-5 text-gray-500" />
              </div>
              <div className="text-left">
                <p className="font-medium text-sm">Unassigned</p>
                <p className="text-xs text-muted-foreground">Remove assignment</p>
              </div>
            </div>
            {selectedMember === null && (
              <Check className="w-5 h-5 text-primary" />
            )}
          </button>

          {/* Team members */}
          {teamMembers.map((member) => {
            const initials = member.name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2);

            const isSelected = selectedMember === member.id;

            return (
              <button
                key={member.id} 
                onClick={() => setSelectedMember(member.id)}
                className={cn(
                  "w-full flex items-center justify-between p-3 rounded-lg border transition-colors",
                  isSelected
                    ? "border-primary bg-primary/5"
                    : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                )}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-full bg-primary text-white text-sm font-bold flex items-center justify-center shrink-0">
                    {initials}
                  </div>
                  <div className="text-left min-w-0 flex-1">
                    <p className="font-medium text-sm truncate">{member.name}</p>
                    <p className="text-xs text-muted-foreground truncate capitalize">
                      {member.role || "Team Member"}
                    </p>
                  </div>
                </div>
                {isSelected && <Check className="w-5 h-5 text-primary" />}
              </button>
            );
          })}

          {teamMembers.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <p className="text-sm">No team members available</p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            disabled={isAssigning}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleAssign}
            disabled={isAssigning}
          >
            {isAssigning ? "Assigning..." : "Assign"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
