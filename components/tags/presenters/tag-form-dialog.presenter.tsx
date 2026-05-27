"use client";

import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TAG_COLORS } from "@/mocks/tags";
import type { Tag } from "@/types/tag";
import { cn } from "@/lib/utils";

interface TagFormDialogPresenterProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  tag: Tag | null;
  formName: string;
  formColor: string;
  formDescription: string;
  formIsWebhookTrigger: boolean;
  onFormNameChange: (value: string) => void;
  onFormColorChange: (value: string) => void;
  onFormDescriptionChange: (value: string) => void;
  onFormIsWebhookTriggerChange: (value: boolean) => void;
  onSubmit: () => void;
}

export function TagFormDialogPresenter({
  isOpen,
  onOpenChange,
  tag,
  formName,
  formColor,
  formDescription,
  formIsWebhookTrigger,
  onFormNameChange,
  onFormColorChange,
  onFormDescriptionChange,
  onFormIsWebhookTriggerChange,
  onSubmit,
}: TagFormDialogPresenterProps) {
  const isEditing = !!tag;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Tag" : "Create Tag"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="tag-name">Name</Label>
            <Input
              id="tag-name"
              placeholder="Enter tag name"
              value={formName}
              onChange={(e) => onFormNameChange(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Color</Label>
            <div className="flex flex-wrap gap-2">
              {TAG_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => onFormColorChange(color)}
                  className={cn(
                    "h-8 w-8 rounded-full border-2 transition-all cursor-pointer flex items-center justify-center",
                    formColor === color
                      ? "border-foreground scale-110"
                      : "border-transparent hover:scale-105"
                  )}
                  style={{ backgroundColor: color }}
                >
                  {formColor === color && (
                    <Check className="h-4 w-4 text-white" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="tag-description">Description (optional)</Label>
            <Textarea
              id="tag-description"
              placeholder="Enter a description for this tag"
              value={formDescription}
              onChange={(e) => onFormDescriptionChange(e.target.value)}
              rows={3}
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label htmlFor="webhook-trigger" className="text-sm font-medium">
                Webhook Trigger
              </Label>
              <p className="text-xs text-muted-foreground">
                Trigger automation when this tag is assigned
              </p>
            </div>
            <Switch
              id="webhook-trigger"
              checked={formIsWebhookTrigger}
              onCheckedChange={onFormIsWebhookTriggerChange}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="accent" onClick={onSubmit}>
            {isEditing ? "Save Changes" : "Create Tag"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
