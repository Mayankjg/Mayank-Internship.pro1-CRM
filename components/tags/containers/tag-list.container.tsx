"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { TagHeaderPresenter } from "../presenters/tag-header.presenter";
import { TagSearchPresenter } from "../presenters/tag-search.presenter";
import { TagTablePresenter } from "../presenters/tag-table.presenter";
import { TagFormDialogPresenter } from "../presenters/tag-form-dialog.presenter";
import { TagDeleteDialogPresenter } from "../presenters/tag-delete-dialog.presenter";
import { useTags, useCreateTag } from "@/hooks/use-tag";
import { useOrgStore } from "@/stores/org-store";
import { TAG_COLORS } from "@/constants/tags";
import type { UITag } from "@/types/tag";

// Helper to generate slug from name
function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function TagListContainer() {
  // Get organization ID from store
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId = activeOrg?.id || "";

  // Use real hooks
  const tagsQuery = useTags(orgId);
  const tags = tagsQuery.data || [];
  const createTag = useCreateTag(orgId);

  const [searchQuery, setSearchQuery] = useState("");

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentTag, setCurrentTag] = useState<UITag | null>(null);
  const [formName, setFormName] = useState("");
  const [formColor, setFormColor] = useState(TAG_COLORS[0]);
  const [formDescription, setFormDescription] = useState("");

  // Delete dialog state
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteTag, setDeleteTag] = useState<UITag | null>(null);

  // Filtered tags
  const filteredTags = useMemo(() => {
    return tags.filter((tag) =>
      tag.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [tags, searchQuery]);

  // Open add modal
  const handleAddClick = () => {
    setCurrentTag(null);
    setFormName("");
    setFormColor(TAG_COLORS[0]);
    setFormDescription("");
    setIsFormOpen(true);
  };

  // Open edit modal
  const handleEditClick = (tag: UITag) => {
    setCurrentTag(tag);
    setFormName(tag.name);
    setFormColor(tag.color || TAG_COLORS[0]);
    setFormDescription(tag.description || "");
    setIsFormOpen(true);
  };

  // Save tag
  const handleSaveTag = async () => {
    if (!formName.trim()) {
      toast.error("Name is required");
      return;
    }

    try {
      if (currentTag) {
        // TODO: Implement update tag when API supports it
        toast.info("Update functionality coming soon");
      } else {
        await createTag.mutateAsync({
          name: formName.trim(),
          slug: generateSlug(formName),
          color: formColor,
          description: formDescription.trim() || undefined,
        });
      }
      setIsFormOpen(false);
    } catch (error) {
      // Error is handled by the hook
      console.error(error);
    }
  };

  // Delete handlers
  const handleDeleteClick = (tag: UITag) => {
    setDeleteTag(tag);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (deleteTag) {
      // TODO: Implement delete tag when API supports it
      toast.info("Delete functionality coming soon");
    }
    setIsDeleteOpen(false);
    setDeleteTag(null);
  };

  return (
    <div className="flex flex-col gap-6">
      <TagHeaderPresenter onAddClick={handleAddClick} />

      <TagSearchPresenter value={searchQuery} onChange={setSearchQuery} />

      <TagTablePresenter
        tags={filteredTags}
        searchQuery={searchQuery}
        isLoading={tagsQuery.isLoading}
        onEdit={handleEditClick}
        onDelete={handleDeleteClick}
        onAddClick={handleAddClick}
      />

      <TagFormDialogPresenter
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        tag={currentTag}
        formName={formName}
        formColor={formColor}
        formDescription={formDescription}
        onFormNameChange={setFormName}
        onFormColorChange={setFormColor}
        onFormDescriptionChange={setFormDescription}
        onSubmit={handleSaveTag}
        isSubmitting={createTag.isCreating}
      />

      <TagDeleteDialogPresenter
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
