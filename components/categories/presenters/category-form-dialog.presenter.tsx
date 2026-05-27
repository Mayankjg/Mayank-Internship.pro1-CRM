"use client";

import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CATEGORY_COLORS } from "@/mocks/categories";
import type { Category } from "@/types/category";
import { cn } from "@/lib/utils";

export interface CategoryFormDialogPresenterProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  category: Category | null;
  categories: Category[];
  formName: string;
  formSlug: string;
  formParentId: string | null;
  formDescription: string;
  formColor: string;
  formImageUrl: string;
  formSortOrder: number;
  formIsActive: boolean;
  onFormNameChange: (value: string) => void;
  onFormSlugChange: (value: string) => void;
  onFormParentIdChange: (value: string | null) => void;
  onFormDescriptionChange: (value: string) => void;
  onFormColorChange: (value: string) => void;
  onFormImageUrlChange: (value: string) => void;
  onFormSortOrderChange: (value: number) => void;
  onFormIsActiveChange: (value: boolean) => void;
  onSubmit: () => void;
}

export function CategoryFormDialogPresenter({
  isOpen,
  onOpenChange,
  category,
  categories,
  formName,
  formSlug,
  formParentId,
  formDescription,
  formColor,
  formImageUrl,
  formSortOrder,
  formIsActive,
  onFormNameChange,
  onFormSlugChange,
  onFormParentIdChange,
  onFormDescriptionChange,
  onFormColorChange,
  onFormImageUrlChange,
  onFormSortOrderChange,
  onFormIsActiveChange,
  onSubmit,
}: CategoryFormDialogPresenterProps) {
  // Filter out current category from parent options (can't be its own parent)
  const parentOptions = categories.filter((c) => c.id !== category?.id);

  // Auto-generate slug from name
  const handleNameChange = (value: string) => {
    onFormNameChange(value);
    // Auto-generate slug if not editing
    if (!category) {
      const slug = value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      onFormSlugChange(slug);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white border border-[#e2e6f0] p-6 rounded-2xl sm:max-w-lg w-full shadow-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-gray-900">
            {category ? "Edit Category" : "New Category"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="category-name" className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Name *
            </Label>
            <Input
              id="category-name"
              value={formName}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Electronics"
              className="h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
            />
          </div>

          {/* Slug */}
          <div className="space-y-2">
            <Label htmlFor="category-slug" className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Slug
            </Label>
            <Input
              id="category-slug"
              value={formSlug}
              onChange={(e) => onFormSlugChange(e.target.value)}
              placeholder="e.g. electronics"
              className="h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
            />
          </div>

          {/* Parent Category */}
          <div className="space-y-2">
            <Label htmlFor="category-parent" className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Parent Category
            </Label>
            <Select
              value={formParentId || "none"}
              onValueChange={(value) => onFormParentIdChange(value === "none" ? null : value)}
            >
              <SelectTrigger className="h-9 border-[#e2e6f0] rounded-lg text-sm bg-white">
                <SelectValue placeholder="Select parent category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">None (Top Level)</SelectItem>
                {parentOptions.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="category-description" className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Description
            </Label>
            <Textarea
              id="category-description"
              value={formDescription}
              onChange={(e) => onFormDescriptionChange(e.target.value)}
              placeholder="Enter category description"
              rows={3}
              className="border-[#e2e6f0] rounded-lg text-sm bg-white resize-none"
            />
          </div>

          {/* Color */}
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Color
            </Label>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_COLORS.map((color) => (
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

          {/* Image URL */}
          <div className="space-y-2">
            <Label htmlFor="category-image" className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Image URL
            </Label>
            <Input
              id="category-image"
              value={formImageUrl}
              onChange={(e) => onFormImageUrlChange(e.target.value)}
              placeholder="https://example.com/image.jpg"
              className="h-9 border-[#e2e6f0] rounded-lg text-sm bg-white"
            />
          </div>

          {/* Sort Order */}
          <div className="space-y-2">
            <Label htmlFor="category-sort" className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Sort Order
            </Label>
            <Input
              id="category-sort"
              type="number"
              min={0}
              value={formSortOrder}
              onChange={(e) => onFormSortOrderChange(parseInt(e.target.value) || 0)}
              placeholder="1"
              className="h-9 border-[#e2e6f0] rounded-lg text-sm bg-white w-24"
            />
          </div>

          {/* Active Toggle */}
          <div className="flex items-center justify-between rounded-lg border border-[#e2e6f0] p-4">
            <div className="space-y-0.5">
              <Label htmlFor="category-active" className="text-sm font-medium text-gray-700">
                Active
              </Label>
              <p className="text-xs text-muted-foreground">
                Category will be visible when active
              </p>
            </div>
            <Switch
              id="category-active"
              checked={formIsActive}
              onCheckedChange={onFormIsActiveChange}
              className="cursor-pointer"
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="border-[#e2e6f0]">
            Cancel
          </Button>
          <Button variant="accent" onClick={onSubmit}>
            {category ? "Save Changes" : "Create"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
