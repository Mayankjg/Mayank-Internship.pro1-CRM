"use client";

import { Loader2 } from "lucide-react";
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
import {
  TEAM_MEMBER_ROLES,
  TEAM_MEMBER_ROLE_LABELS,
  type TeamMemberRole,
  type UIMember,
} from "@/types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  member: UIMember;
  role: TeamMemberRole;
  setRole: (value: TeamMemberRole) => void;
  onSubmit: () => void;
  isSubmitting?: boolean;
}

export function ChangeMemberRoleModalPresenter({
  isOpen,
  onClose,
  member,
  role,
  setRole,
  onSubmit,
  isSubmitting,
}: Props) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-white p-6 sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Change Member Role</DialogTitle>
          <DialogDescription>
            Update the organization role for {member.user.name}.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-1.5 py-2">
          <Label>Role</Label>
          <Select
            value={role}
            onValueChange={(value) => setRole(value as TeamMemberRole)}
            disabled={isSubmitting}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TEAM_MEMBER_ROLES.map((item) => (
                <SelectItem key={item} value={item}>
                  {TEAM_MEMBER_ROLE_LABELS[item]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <DialogFooter className="gap-2 border-t pt-4">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="button" onClick={onSubmit} disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Role
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
