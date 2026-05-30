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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ORG_ROLE, type OrgRole } from "@/types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  email: string;
  setEmail: (value: string) => void;
  role: OrgRole;
  setRole: (value: OrgRole) => void;
  onSubmit: () => void;
  isSubmitting?: boolean;
}

export function InviteMemberModalPresenter({
  isOpen,
  onClose,
  email,
  setEmail,
  role,
  setRole,
  onSubmit,
  isSubmitting,
}: Props) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-white border border-gray-200 p-6 rounded-2xl sm:max-w-md w-full shadow-lg">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">
            Invite Team Member
          </DialogTitle>
          <DialogDescription className="text-gray-500 text-sm">
            Send an invitation email to join your organization.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Email Address
            </Label>
            <Input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="john@company.com"
              type="email"
              disabled={isSubmitting}
              className="border-gray-200 h-9 rounded-lg text-sm"
            />
          </div>

          {/* Role */}
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Role
            </Label>
            <Select
              value={role}
              onValueChange={(v) => setRole(v as OrgRole)}
              disabled={isSubmitting}
            >
              <SelectTrigger className="h-9 w-full rounded-lg border-gray-200">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ORG_ROLE.ADMIN}>Admin</SelectItem>
                <SelectItem value={ORG_ROLE.MANAGER}>Manager</SelectItem>
                <SelectItem value={ORG_ROLE.SALES}>Sales</SelectItem>
                <SelectItem value={ORG_ROLE.AGENT}>Agent</SelectItem>
                <SelectItem value={ORG_ROLE.MEMBER}>Member</SelectItem>
              </SelectContent>
            </Select>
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
            disabled={isSubmitting || !email.trim()}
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
