"use client";

import { useState, useMemo } from "react";
import { TagHeaderPresenter } from "../presenters/tag-header.presenter";
import { TagSearchPresenter } from "../presenters/tag-search.presenter";
import { TagTablePresenter } from "../presenters/tag-table.presenter";
import { TagFormDialogPresenter } from "../presenters/tag-form-dialog.presenter";
import { TagDeleteDialogPresenter } from "../presenters/tag-delete-dialog.presenter";
import { useTags, useCreateTag, useUpdateTag, useDeleteTag } from "@/hooks/use-tag";
import { useOrgStore } from "@/stores/org-store";
import { useCurrentPermissions } from "@/hooks/use-current-permissions";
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
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId = activeOrg?.id || "";
  const { getModuleCapabilities } = useCurrentPermissions();
  const tagCapabilities = getModuleCapabilities("tags");
  const canWriteTags = tagCapabilities.write;
  const canDeleteTags = tagCapabilities.delete;

  const createTag  = useCreateTag(orgId);
  const updateTag  = useUpdateTag(orgId);
  const deleteTag  = useDeleteTag(orgId);

  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);

  // Build API params for server-side search and pagination
  const apiParams = useMemo(() => {
    const params: any = { page: currentPage, limit: itemsPerPage };
    if (searchQuery.trim()) {
      params.search = searchQuery.trim();
    }
    return params;
  }, [searchQuery, currentPage, itemsPerPage]);

  const tagsQuery  = useTags(orgId, apiParams);
  const tags       = tagsQuery.data?.tags || [];
  const pagination = tagsQuery.data?.pagination;
  const totalItems = pagination?.total ?? 0;
  const totalPages = pagination?.total_pages ?? 1;

  const [isFormOpen, setIsFormOpen]           = useState(false);
  const [currentTag, setCurrentTag]           = useState<UITag | null>(null);
  const [formName, setFormName]               = useState("");
  const [formColor, setFormColor]             = useState(TAG_COLORS[0]);
  const [formDescription, setFormDescription] = useState("");

  // Delete dialog state
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<UITag | null>(null);

  // Server already filters, so use tags directly
  const filteredTags = tags;

  // ─── Handlers ───────────────────────────────────────────────────────────────

  const handleAddClick = () => {
    if (!canWriteTags) return;
    setCurrentTag(null);
    setFormName("");
    setFormColor(TAG_COLORS[0]);
    setFormDescription("");
    setIsFormOpen(true);
  };

  const handleEditClick = (tag: UITag) => {
    if (!canWriteTags) return;
    setCurrentTag(tag);
    setFormName(tag.name);
    setFormColor(tag.color || TAG_COLORS[0]);
    setFormDescription(tag.description || "");
    setIsFormOpen(true);
  };

  const handleSaveTag = async () => {
    if (!canWriteTags) return;
    if (!formName.trim()) return;

    try {
      if (currentTag) {
        await updateTag.mutateAsync({
          tagId:   currentTag.id,
          payload: {
            name:        formName.trim(),
            color:       formColor,
            description: formDescription.trim() || undefined,
          },
        });
      } else {
        await createTag.mutateAsync({
          name:        formName.trim(),
          slug:        generateSlug(formName),
          color:       formColor,
          description: formDescription.trim() || undefined,
        });
      }
      setIsFormOpen(false);
    } catch {
      // Errors are handled by the hooks via toast
    }
  };

  const handleDeleteClick = (tag: UITag) => {
    if (!canDeleteTags) return;
    setDeleteTarget(tag);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!canDeleteTags) return;
    if (!deleteTarget) return;

    try {
      await deleteTag.mutateAsync(deleteTarget.id);
    } catch {
      // Errors are handled by the hook via toast
    } finally {
      setIsDeleteOpen(false);
      setDeleteTarget(null);
    }
  };

  const handleCancelDelete = () => {
    setIsDeleteOpen(false);
    setDeleteTarget(null);
  };

  const handlePageChange = (page: number) => setCurrentPage(page);
  const handleItemsPerPageChange = (items: number) => {
    setItemsPerPage(items);
    setCurrentPage(1);
  };

  // ─── Derived state ───────────────────────────────────────────────────────────

  const isSubmitting = currentTag ? updateTag.isUpdating : createTag.isCreating;

  return (
    <div className="flex flex-col gap-6">
      <TagHeaderPresenter onAddClick={canWriteTags ? handleAddClick : undefined} />

      <TagSearchPresenter value={searchQuery} onChange={setSearchQuery} />

      <TagTablePresenter
        tags={filteredTags}
        searchQuery={searchQuery}
        isLoading={tagsQuery.isLoading}
        onEdit={canWriteTags ? handleEditClick : undefined}
        onDelete={canDeleteTags ? handleDeleteClick : undefined}
        onAddClick={canWriteTags ? handleAddClick : undefined}
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        itemsPerPage={itemsPerPage}
        onPageChange={handlePageChange}
        onItemsPerPageChange={handleItemsPerPageChange}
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
        isSubmitting={isSubmitting}
      />

      <TagDeleteDialogPresenter
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
        isDeleting={deleteTag.isDeleting}
      />
    </div>
  );
}