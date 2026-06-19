"use client";

import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { RoleListItem, UIMember, UITeamUnit } from "@/types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  teams: UITeamUnit[];
  members: UIMember[];
  roles: RoleListItem[];
  isRolesLoading?: boolean;
  email: string;
  setEmail: (value: string) => void;
  role: string;
  setRole: (value: string) => void;
  teamId: string;
  setTeamId: (value: string) => void;
  reportsTo: string;
  setReportsTo: (value: string) => void;
  message: string;
  setMessage: (value: string) => void;
  noReportsToValue: string;
  onSubmit: () => void;
  isSubmitting?: boolean;
}

export function InviteMemberModalPresenter({
  isOpen,
  onClose,
  teams,
  members,
  roles,
  isRolesLoading,
  email,
  setEmail,
  role,
  setRole,
  teamId,
  setTeamId,
  reportsTo,
  setReportsTo,
  message,
  setMessage,
  noReportsToValue,
  onSubmit,
  isSubmitting,
}: Props) {
  const assignableRoles = roles.filter((item) => item.name !== "admin");
  const canSubmit = !!email.trim() && !!role && !!teamId && !isSubmitting;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-white border border-gray-200 p-6 rounded-2xl sm:max-w-2xl w-full shadow-lg">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">
            Invite Team Member
          </DialogTitle>
          <DialogDescription className="text-gray-500 text-sm">
            Send an invitation email to join your organization.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-semibold text-gray-500">
                Email Address <span className="text-destructive">*</span>
              </Label>
              <Input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="john.doe@company.com"
                type="email"
                disabled={isSubmitting}
                className="border-gray-200 h-10 rounded-lg text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-xs font-semibold text-gray-500">
                Role <span className="text-destructive">*</span>
              </Label>
              <Select
                value={role}
                onValueChange={setRole}
                disabled={isSubmitting || isRolesLoading || assignableRoles.length === 0}
              >
                <SelectTrigger className="h-10 w-full rounded-lg border-gray-200">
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
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-semibold text-gray-500">
              Team <span className="text-destructive">*</span>
            </Label>
            <Select value={teamId} onValueChange={setTeamId} disabled={isSubmitting}>
              <SelectTrigger className="h-10 w-full rounded-lg border-gray-200">
                <SelectValue placeholder="Select team" />
              </SelectTrigger>
              <SelectContent>
                {teams.map((team) => (
                  <SelectItem key={team.id} value={team.id}>
                    {team.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-semibold text-gray-500">
              Reporting To <span className="font-normal">(Optional)</span>
            </Label>
            <Select value={reportsTo} onValueChange={setReportsTo} disabled={isSubmitting}>
              <SelectTrigger className="h-10 w-full rounded-lg border-gray-200">
                <SelectValue placeholder="Select reporting manager" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={noReportsToValue}>No reporting manager</SelectItem>
                {members.map((member) => (
                  <SelectItem key={member.user.id} value={member.user.id}>
                    {member.user.name} ({member.role.name})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-semibold text-gray-500">
              Message <span className="font-normal">(Optional)</span>
            </Label>
            <Textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="You are invited to join our organization. Please accept the invitation to get started."
              disabled={isSubmitting}
              className="min-h-16 rounded-lg border-gray-200 text-sm"
            />
          </div>
        </div>

        <DialogFooter className="mt-6 gap-2 border-t pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg h-9 border-gray-200 cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={onSubmit}
            disabled={!canSubmit}
            className="bg-black hover:bg-zinc-800 text-white rounded-lg h-9 shadow-sm cursor-pointer"
          >
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Send Invitation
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
