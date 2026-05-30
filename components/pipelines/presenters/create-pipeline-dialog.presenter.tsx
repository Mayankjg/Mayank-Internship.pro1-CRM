"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface CreatePipelineDialogPresenterProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  name: string;
  onNameChange: (name: string) => void;
  onCreate: () => void;
  isCreating: boolean;
}

export function CreatePipelineDialogPresenter({
  open,
  onOpenChange,
  name,
  onNameChange,
  onCreate,
  isCreating,
}: CreatePipelineDialogPresenterProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm bg-white border-gray-200">
        <DialogHeader>
          <DialogTitle className="text-gray-900">New Pipeline</DialogTitle>
        </DialogHeader>
        <div className="py-2">
          <Label className="text-gray-700">Pipeline Name</Label>
          <Input
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="e.g., Enterprise Sales"
            className="mt-2 bg-white border-gray-300 text-gray-900"
            onKeyDown={(e) => {
              if (e.key === "Enter" && name.trim()) onCreate();
            }}
          />
          <p className="mt-2 text-xs text-gray-500">
            Default stages (New Lead → Won) will be created automatically.
          </p>
        </div>
        <DialogFooter className="bg-gray-50 border-gray-200">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="border-gray-300 text-gray-700 hover:bg-gray-100"
          >
            Cancel
          </Button>
          <Button
            onClick={onCreate}
            disabled={isCreating || !name.trim()}
            className="bg-primary text-white hover:bg-primary/90"
          >
            {isCreating ? "Creating..." : "Create Pipeline"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
