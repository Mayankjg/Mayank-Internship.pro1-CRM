"use client";

import { Loader2, UserPlus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { UIMember, UITeamUnit } from "@/types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  teams: UITeamUnit[];
  members: UIMember[];
  teamId: string;
  setTeamId: (value: string) => void;
  userId: string;
  setUserId: (value: string) => void;
  reportsTo: string;
  setReportsTo: (value: string) => void;
  noManagerValue: string;
  onSubmit: () => void;
  isSubmitting?: boolean;
}

export function AddTeamMemberModalPresenter({
  isOpen,
  onClose,
  teams,
  members,
  teamId,
  setTeamId,
  userId,
  setUserId,
  reportsTo,
  setReportsTo,
  noManagerValue,
  onSubmit,
  isSubmitting,
}: Props) {
  const canSubmit = !!teamId && !!userId && !isSubmitting;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-white p-6 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add Member to Team</DialogTitle>
          <DialogDescription>
            Assign an existing organization member to a team unit.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="space-y-1.5">
            <Label>
              Team <span className="text-destructive">*</span>
            </Label>
            <Select value={teamId} onValueChange={setTeamId} disabled={isSubmitting}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select team" />
              </SelectTrigger>
              <SelectContent>
                {teams.map((team) => (
                  <SelectItem key={team.id} value={team.id}>
                    {team.name} ({team.team_type_label})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>
              Member <span className="text-destructive">*</span>
            </Label>
            <Select value={userId} onValueChange={setUserId} disabled={isSubmitting}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select member" />
              </SelectTrigger>
              <SelectContent>
                {members.map((member) => (
                  <SelectItem key={member.user.id} value={member.user.id}>
                    {member.user.name} ({member.role.name})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Reports To</Label>
            <Select value={reportsTo} onValueChange={setReportsTo} disabled={isSubmitting}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select reporting manager" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={noManagerValue}>No reporting manager</SelectItem>
                {members
                  .filter((member) => member.user.id !== userId)
                  .map((member) => (
                    <SelectItem key={member.user.id} value={member.user.id}>
                      {member.user.name} ({member.role.name})
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs text-blue-700">
            This assigns the selected member to the selected team. It does not create a new user account.
          </div>
        </div>

        <DialogFooter className="gap-2 border-t pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button type="button" onClick={onSubmit} disabled={!canSubmit}>
            {isSubmitting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <UserPlus className="mr-2 h-4 w-4" />
            )}
            Add Member
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
