"use client";

import { Building2, GitBranch, Info, Loader2 } from "lucide-react";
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
  selectedParent: UITeamUnit | null;
  selectedManagerName: string | null;
  rootValue: string;
  noManagerValue: string;
  onSubmit: () => void;
  isSubmitting?: boolean;
}

export function CreateTeamModalPresenter({
  isOpen,
  onClose,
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
  selectedParent,
  selectedManagerName,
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
          <DialogTitle>Create Team</DialogTitle>
          <DialogDescription>
            Add a new team unit under your organization.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>
                Team Name <span className="text-destructive">*</span>
              </Label>
              <Input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter team name"
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-1.5">
              <Label>
                Team Type <span className="text-destructive">*</span>
              </Label>
              <Select
                value={teamType}
                onValueChange={(value) => setTeamType(value as TeamType)}
                disabled={isSubmitting}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select team type" />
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
              <Select
                value={parentTeamId}
                onValueChange={setParentTeamId}
                disabled={isSubmitting}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select parent team" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={rootValue}>No parent / Root level</SelectItem>
                  {teams.map((team) => (
                    <SelectItem key={team.id} value={team.id}>
                      {team.name} ({team.team_type_label})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Team Leader</Label>
              <Select
                value={managerUserId}
                onValueChange={setManagerUserId}
                disabled={isSubmitting}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select team leader" />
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

          <div className="flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs text-blue-700">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              If no parent team is selected, this unit will be created at the root level.
            </p>
          </div>

          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Enter team description"
              disabled={isSubmitting}
              className="min-h-20"
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
            <div>
              <Label>Active Team</Label>
              <p className="text-xs text-muted-foreground">
                Active teams can be used for assignment and reporting.
              </p>
            </div>
            <Switch checked={isActive} onCheckedChange={setIsActive} disabled={isSubmitting} />
          </div>

          <div className="rounded-lg border border-border p-4">
            <h3 className="mb-3 text-sm font-semibold">Team Hierarchy Preview</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Building2 className="h-4 w-4 text-primary" />
                <span>Organization</span>
              </div>
              {selectedParent ? (
                <>
                  <PreviewLine depth={1} label={selectedParent.name} />
                  <PreviewLine
                    depth={2}
                    label={name.trim() || "New Team"}
                    helper={`${TEAM_TYPE_LABELS[teamType]}${selectedManagerName ? ` - ${selectedManagerName}` : ""}`}
                    active
                  />
                </>
              ) : (
                <PreviewLine
                  depth={1}
                  label={name.trim() || "New Team"}
                  helper={`${TEAM_TYPE_LABELS[teamType]}${selectedManagerName ? ` - ${selectedManagerName}` : ""}`}
                  active
                />
              )}
            </div>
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
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create Team
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function PreviewLine({
  depth,
  label,
  helper,
  active,
}: {
  depth: number;
  label: string;
  helper?: string;
  active?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-2 rounded-md px-2 py-1.5 ${active ? "bg-primary/5 text-primary" : ""}`}
      style={{ marginLeft: `${depth * 24}px` }}
    >
      <GitBranch className="h-4 w-4" />
      <div>
        <p className="font-medium">{label}</p>
        {helper && <p className="text-xs text-muted-foreground">{helper}</p>}
      </div>
    </div>
  );
}
