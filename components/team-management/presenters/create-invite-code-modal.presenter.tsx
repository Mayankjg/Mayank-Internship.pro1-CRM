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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ORG_ROLE, type OrgRole } from "@/types";

const INVITE_ROLE_OPTIONS: Array<{ label: string; value: OrgRole }> = [
  { label: "Admin", value: ORG_ROLE.ADMIN },
  { label: "Manager", value: ORG_ROLE.MANAGER },
  { label: "Sales", value: ORG_ROLE.SALES },
  { label: "Agent", value: ORG_ROLE.AGENT },
  { label: "Member", value: ORG_ROLE.MEMBER },
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
  role: OrgRole;
  setRole: (value: OrgRole) => void;
  maxUses: string;
  setMaxUses: (value: string) => void;
  isUnlimited: boolean;
  setIsUnlimited: (value: boolean) => void;
  onSubmit: () => void;
  isSubmitting?: boolean;
}

export function CreateInviteCodeModalPresenter({
  isOpen,
  onClose,
  role,
  setRole,
  maxUses,
  setMaxUses,
  isUnlimited,
  setIsUnlimited,
  onSubmit,
  isSubmitting,
}: Props) {
  const parsedMaxUses = Number(maxUses);
  const canSubmit = isUnlimited || (Number.isInteger(parsedMaxUses) && parsedMaxUses > 0);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-white p-6 sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create Invite Code</DialogTitle>
          <DialogDescription>
            Generate a reusable invite code for joining this organization.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="space-y-1.5">
            <Label>Role</Label>
            <Select
              value={role}
              onValueChange={(value) => setRole(value as OrgRole)}
              disabled={isSubmitting}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {INVITE_ROLE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
            <div>
              <Label>Unlimited uses</Label>
              <p className="text-xs text-muted-foreground">
                Send max_uses as null.
              </p>
            </div>
            <Switch
              checked={isUnlimited}
              onCheckedChange={setIsUnlimited}
              disabled={isSubmitting}
            />
          </div>

          {!isUnlimited && (
            <div className="space-y-1.5">
              <Label>Max Uses</Label>
              <Input
                type="number"
                min={1}
                value={maxUses}
                onChange={(event) => setMaxUses(event.target.value)}
                disabled={isSubmitting}
              />
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 border-t pt-4">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="button" onClick={onSubmit} disabled={!canSubmit || isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Code
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
