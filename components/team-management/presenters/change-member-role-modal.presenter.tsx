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
import type { RoleListItem, TeamMemberRole, UIMember } from "@/types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  member: UIMember;
  roles: RoleListItem[];
  isRolesLoading?: boolean;
  role: TeamMemberRole;
  setRole: (value: TeamMemberRole) => void;
  onSubmit: () => void;
  isSubmitting?: boolean;
}

export function ChangeMemberRoleModalPresenter({
  isOpen,
  onClose,
  member,
  roles,
  isRolesLoading,
  role,
  setRole,
  onSubmit,
  isSubmitting,
}: Props) {
  const assignableRoles = roles.filter((item) => item.name !== "admin");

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
            disabled={isSubmitting || isRolesLoading || assignableRoles.length === 0}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder={isRolesLoading ? "Loading roles..." : "Select role"} />
            </SelectTrigger>
            <SelectContent>
              {assignableRoles.map((item) => (
                <SelectItem key={item.id} value={item.name}>
                  {formatRoleLabel(item.name)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <DialogFooter className="gap-2 border-t pt-4">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="button" onClick={onSubmit} disabled={isSubmitting || isRolesLoading || assignableRoles.length === 0}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Role
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function formatRoleLabel(role: string) {
  return role
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
