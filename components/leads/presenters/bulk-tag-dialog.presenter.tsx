"use client";

import { useState } from "react";
import { Tag, Plus } from "lucide-react";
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
import { Badge } from "@/components/ui/badge";

// Mock tags - replace with actual tags from API
const MOCK_TAGS = [
  { id: "tag-1", name: "Hot Lead", color: "red" },
  { id: "tag-2", name: "Follow Up", color: "blue" },
  { id: "tag-3", name: "VIP", color: "purple" },
  { id: "tag-4", name: "Interested", color: "green" },
];

export interface BulkTagDialogPresenterProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  selectedCount: number;
  onAddTag: (tagIds: string[]) => void;
  isAdding?: boolean;
}

export function BulkTagDialogPresenter({
  isOpen,
  onOpenChange,
  selectedCount,
  onAddTag,
  isAdding = false,
}: BulkTagDialogPresenterProps) {
  const [selectedTags, setSelectedTags] = useState<Set<string>>(new Set());
  const [searchValue, setSearchValue] = useState("");

  const filteredTags = MOCK_TAGS.filter((tag) =>
    tag.name.toLowerCase().includes(searchValue.toLowerCase())
  );

  const toggleTag = (tagId: string) => {
    const newSelected = new Set(selectedTags);
    if (newSelected.has(tagId)) {
      newSelected.delete(tagId);
    } else {
      newSelected.add(tagId);
    }
    setSelectedTags(newSelected);
  };

  const handleAdd = () => {
    if (selectedTags.size === 0) return;
    onAddTag(Array.from(selectedTags));
    setSelectedTags(new Set());
    setSearchValue("");
  };

  const handleCancel = () => {
    setSelectedTags(new Set());
    setSearchValue("");
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Tag className="w-5 h-5" />
            Add Tags
          </DialogTitle>
          <DialogDescription>
            Add tags to {selectedCount} selected lead{selectedCount !== 1 ? "s" : ""}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <Input
            placeholder="Search tags..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
          />

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {filteredTags.map((tag) => {
              const isSelected = selectedTags.has(tag.id);

              return (
                <button
                  key={tag.id}
                  onClick={() => toggleTag(tag.id)}
                  className={`w-full flex items-center justify-between p-3 rounded-lg border transition-colors ${
                    isSelected
                      ? "border-primary bg-primary/5"
                      : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <Badge variant="blue">{tag.name}</Badge>
                  {isSelected && (
                    <div className="w-5 h-5 rounded bg-primary flex items-center justify-center">
                      <Plus className="w-3 h-3 text-white" />
                    </div>
                  )}
                </button>
              );
            })}

            {filteredTags.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <p className="text-sm">No tags found</p>
              </div>
            )}
          </div>

          {selectedTags.size > 0 && (
            <div className="pt-2 border-t">
              <p className="text-sm text-muted-foreground mb-2">
                Selected: {selectedTags.size} tag{selectedTags.size !== 1 ? "s" : ""}
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            disabled={isAdding}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleAdd}
            disabled={isAdding || selectedTags.size === 0}
          >
            {isAdding ? "Adding..." : `Add ${selectedTags.size || ""} Tag${selectedTags.size !== 1 ? "s" : ""}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
