"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { TagHeaderPresenter } from "../presenters/tag-header.presenter";
import { TagSearchPresenter } from "../presenters/tag-search.presenter";
import { TagTablePresenter } from "../presenters/tag-table.presenter";
import { TagFormDialogPresenter } from "../presenters/tag-form-dialog.presenter";
import { TagDeleteDialogPresenter } from "../presenters/tag-delete-dialog.presenter";
import { sampleTags, TAG_COLORS } from "@/mocks/tags";
import type { Tag } from "@/types/tag";

export function TagListContainer() {
  const [tags, setTags] = useState<Tag[]>(sampleTags);
  const [searchQuery, setSearchQuery] = useState("");

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentTag, setCurrentTag] = useState<Tag | null>(null);
  const [formName, setFormName] = useState("");
  const [formColor, setFormColor] = useState(TAG_COLORS[0]);
  const [formDescription, setFormDescription] = useState("");
  const [formIsWebhookTrigger, setFormIsWebhookTrigger] = useState(false);

  // Delete dialog state
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteTag, setDeleteTag] = useState<Tag | null>(null);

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
    setFormIsWebhookTrigger(false);
    setIsFormOpen(true);
  };

  // Open edit modal
  const handleEditClick = (tag: Tag) => {
    setCurrentTag(tag);
    setFormName(tag.name);
    setFormColor(tag.color);
    setFormDescription(tag.description || "");
    setFormIsWebhookTrigger(tag.isWebhookTrigger);
    setIsFormOpen(true);
  };

  // Save tag
  const handleSaveTag = () => {
    if (!formName.trim()) {
      toast.error("Name is required");
      return;
    }

    if (currentTag) {
      setTags((prev) =>
        prev.map((t) =>
          t.id === currentTag.id
            ? {
                ...t,
                name: formName,
                color: formColor,
                description: formDescription,
                isWebhookTrigger: formIsWebhookTrigger,
              }
            : t
        )
      );
      toast.success(`Tag "${formName}" updated successfully`);
    } else {
      const newTag: Tag = {
        id: Math.random().toString(36).substr(2, 9),
        name: formName,
        color: formColor,
        description: formDescription,
        isWebhookTrigger: formIsWebhookTrigger,
        riskLevel: "low",
        usageCount: 0,
        isActive: true,
        createdAt: new Date().toISOString(),
      };
      setTags((prev) => [newTag, ...prev]);
      toast.success(`Tag "${formName}" created successfully`);
    }

    setIsFormOpen(false);
  };

  // Delete handlers
  const handleDeleteClick = (tag: Tag) => {
    setDeleteTag(tag);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = () => {
    if (deleteTag) {
      setTags((prev) => prev.filter((t) => t.id !== deleteTag.id));
      toast.success(`Tag "${deleteTag.name}" deleted successfully`);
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
        formIsWebhookTrigger={formIsWebhookTrigger}
        onFormNameChange={setFormName}
        onFormColorChange={setFormColor}
        onFormDescriptionChange={setFormDescription}
        onFormIsWebhookTriggerChange={setFormIsWebhookTrigger}
        onSubmit={handleSaveTag}
      />

      <TagDeleteDialogPresenter
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
