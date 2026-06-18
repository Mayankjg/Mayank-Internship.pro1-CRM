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
import { Textarea } from "@/components/ui/textarea";
import {
  TEAM_TYPES,
  TEAM_TYPE_LABELS,
  type TeamType,
  type UIMember,
  type UITeamUnit,
} from "@/types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  team: UITeamUnit;
  name: string;
  setName: (value: string) => void;
  teamType: TeamType;
  setTeamType: (value: TeamType) => void;
  parentTeamId: string;
  setParentTeamId: (value: string) => void;
  managerUserId: string;
  setManagerUserId: (value: string) => void;
  description: string;
  setDescription: (value: string) => void;
  isActive: boolean;
  setIsActive: (value: boolean) => void;
  teams: UITeamUnit[];
  members: UIMember[];
  rootValue: string;
  noManagerValue: string;
  onSubmit: () => void;
  isSubmitting?: boolean;
}

export function EditTeamModalPresenter({
  isOpen,
  onClose,
  team,
  name,
  setName,
  teamType,
  setTeamType,
  parentTeamId,
  setParentTeamId,
  managerUserId,
  setManagerUserId,
  description,
  setDescription,
  isActive,
  setIsActive,
  teams,
  members,
  rootValue,
  noManagerValue,
  onSubmit,
  isSubmitting,
}: Props) {
  const canSubmit = name.trim().length > 0 && !isSubmitting;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto bg-white p-6 sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Team</DialogTitle>
          <DialogDescription>
            Update {team.name} details or move it under another parent.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Team Name</Label>
              <Input
                value={name}
                onChange={(event) => setName(event.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Team Type</Label>
              <Select value={teamType} onValueChange={(value) => setTeamType(value as TeamType)} disabled={isSubmitting}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TEAM_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {TEAM_TYPE_LABELS[type]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Parent Team</Label>
              <Select value={parentTeamId} onValueChange={setParentTeamId} disabled={isSubmitting}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={rootValue}>No parent / Root level</SelectItem>
                  {teams.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name} ({item.team_type_label})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Team Leader</Label>
              <Select value={managerUserId} onValueChange={setManagerUserId} disabled={isSubmitting}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={noManagerValue}>No manager</SelectItem>
                  {members.map((member) => (
                    <SelectItem key={member.user.id} value={member.user.id}>
                      {member.user.name} ({member.role.name})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              disabled={isSubmitting}
              className="min-h-20"
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
            <div>
              <Label>Active Team</Label>
              <p className="text-xs text-muted-foreground">
                Inactive teams remain visible but should not be used for new assignments.
              </p>
            </div>
            <Switch checked={isActive} onCheckedChange={setIsActive} disabled={isSubmitting} />
          </div>
        </div>

        <DialogFooter className="gap-2 border-t pt-4">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="button" onClick={onSubmit} disabled={!canSubmit}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
