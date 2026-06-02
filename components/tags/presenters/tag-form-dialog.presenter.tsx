"use client";

import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TAG_COLORS } from "@/constants/tags";
import type { UITag } from "@/types/tag";
import { cn } from "@/lib/utils";

interface TagFormDialogPresenterProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  tag: UITag | null;
  formName: string;
  formColor: string;
  formDescription: string;
  onFormNameChange: (value: string) => void;
  onFormColorChange: (value: string) => void;
  onFormDescriptionChange: (value: string) => void;
  onSubmit: () => void;
  isSubmitting?: boolean;
}

export function TagFormDialogPresenter({
  isOpen,
  onOpenChange,
  tag,
  formName,
  formColor,
  formDescription,
  onFormNameChange,
  onFormColorChange,
  onFormDescriptionChange,
  onSubmit,
  isSubmitting,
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
              disabled={isSubmitting}
            />
            <p className="text-xs text-muted-foreground">
              A slug will be auto-generated from the name
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="tag-description">Description (Optional)</Label>
            <Textarea
              id="tag-description"
              placeholder="Add a brief description for this tag"
              value={formDescription}
              onChange={(e) => onFormDescriptionChange(e.target.value)}
              disabled={isSubmitting}
              rows={3}
              maxLength={500}
              className="resize-none"
            />
            <p className="text-xs text-muted-foreground text-right">
              {formDescription.length}/500 characters
            </p>
          </div>

          <div className="space-y-2">
            <Label>Color</Label>
            <div className="flex flex-wrap gap-2">
              {TAG_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => onFormColorChange(color)}
                  disabled={isSubmitting}
                  className={cn(
                    "h-8 w-8 rounded-full border-2 transition-all cursor-pointer flex items-center justify-center",
                    "disabled:opacity-50 disabled:cursor-not-allowed",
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
        </div>
        <DialogFooter>
          <Button 
            variant="outline" 
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button variant="accent" onClick={onSubmit} disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEditing ? "Save Changes" : "Create Tag"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
