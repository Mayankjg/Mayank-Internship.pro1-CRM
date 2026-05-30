"use client";

import { Copy, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { UIRole } from "@/types/role/role.ui";

interface Props {
  role: UIRole | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  name: string;
  onNameChange: (name: string) => void;
  onClone: () => void;
  cloning: boolean;
}

export function CloneRoleModalPresenter({
  role,
  open,
  onOpenChange,
  name,
  onNameChange,
  onClone,
  cloning,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Copy className="h-5 w-5" />
            Clone Role
          </DialogTitle>
          <DialogDescription>
            Create a new role with the same permissions as &quot;{role?.name}&quot;.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          <div className="space-y-2">
            <Label htmlFor="clone-name">New Role Name</Label>
            <Input
              id="clone-name"
              placeholder="e.g. Senior Manager"
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && onClone()}
              disabled={cloning}
              autoFocus
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={cloning}>
            Cancel
          </Button>
          <Button onClick={onClone} disabled={cloning || name.trim().length < 2}>
            {cloning && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Clone Role
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
