"use client";

import { useState, useMemo } from "react";
import { CategoryHeaderPresenter } from "../presenters/category-header.presenter";
import { CategorySearchPresenter } from "../presenters/category-search.presenter";
import { CategoryTablePresenter } from "../presenters/category-table.presenter";
import { CategoryFormDialogPresenter } from "../presenters/category-form-dialog.presenter";
import { CategoryDeleteDialogPresenter } from "../presenters/category-delete-dialog.presenter";
import { CATEGORY_COLORS } from "@/constants/categories";
import type { Category, UICategoryWithChildren } from "@/types/category";
import {
  useCategories,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
  type CreateCategoryPayload,
  type UpdateCategoryPayload,
} from "@/hooks/use-category";
import { useOrgStore } from "@/stores/org-store";
import { useCurrentPermissions } from "@/hooks/use-current-permissions";

export function CategoryListContainer() {
  // Get organization ID from store
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId = activeOrg?.id || "";
  const { getModuleCapabilities } = useCurrentPermissions();
  const categoryCapabilities = getModuleCapabilities("categories");
  const canWriteCategories = categoryCapabilities.write;
  const canDeleteCategories = categoryCapabilities.delete;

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

  // Fetch categories from API
  const categoriesQuery = useCategories(orgId, apiParams);
  const categories = categoriesQuery.data?.categories || [];
  const pagination = categoriesQuery.data?.pagination;
  const totalItems = pagination?.total ?? 0;
  const totalPages = pagination?.total_pages ?? 1;

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentCategory, setCurrentCategory] = useState<Category | null>(null);
  const [formName, setFormName] = useState("");
  const [formSlug, setFormSlug] = useState("");
  const [formParentId, setFormParentId] = useState<string | null>(null);
  const [formDescription, setFormDescription] = useState("");
  const [formColor, setFormColor] = useState(CATEGORY_COLORS[0]);
  const [formImageUrl, setFormImageUrl] = useState("");
  const [formSortOrder, setFormSortOrder] = useState(1);
  const [formIsActive, setFormIsActive] = useState(true);

  // Delete dialog state
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteTargetCategory, setDeleteTargetCategory] = useState<Category | null>(null);

  const createCategory = useCreateCategory(orgId);
  const updateCategory = useUpdateCategory(orgId, currentCategory?.id || "");
  const deleteCategory = useDeleteCategory(orgId);

  // Flatten categories for display (server already filters)
  const filteredCategories = useMemo(() => {
    const flattenCategories = (cats: UICategoryWithChildren[]): Category[] => {
      return cats.reduce((acc, cat) => {
        acc.push(cat);
        if (cat.children && cat.children.length > 0) {
          acc.push(...cat.children);
        }
        return acc;
      }, [] as Category[]);
    };
    return flattenCategories(categories);
  }, [categories]);

  // Reset form
  const resetForm = () => {
    setFormName("");
    setFormSlug("");
    setFormParentId(null);
    setFormDescription("");
    setFormColor(CATEGORY_COLORS[0]);
    setFormImageUrl("");
    setFormSortOrder(categories.length + 1);
    setFormIsActive(true);
  };

  // Open add modal
  const handleAddClick = () => {
    if (!canWriteCategories) return;
    setCurrentCategory(null);
    resetForm();
    setIsFormOpen(true);
  };

  // Open edit modal
  const handleEditClick = (category: Category) => {
    if (!canWriteCategories) return;
    setCurrentCategory(category);
    setFormName(category.name);
    setFormSlug(category.slug);
    setFormParentId(category.parent_id);
    setFormDescription(category.description || "");
    setFormColor(category.color || CATEGORY_COLORS[0]);
    setFormImageUrl(category.image_url || "");
    setFormSortOrder(category.sort_order);
    setFormIsActive(category.is_active);
    setIsFormOpen(true);
  };

  // Save category
  const handleSaveCategory = async () => {
    if (!canWriteCategories) return;
    if (!formName.trim()) {
      return; // Hook will show error toast
    }

    if (currentCategory) {
      // Update existing category
      const payload: UpdateCategoryPayload = {
        name: formName,
        slug: formSlug || formName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        parent_id: formParentId,
        description: formDescription || undefined,
        color: formColor || undefined,
        image_url: formImageUrl || undefined,
        sort_order: formSortOrder,
        is_active: formIsActive,
      };
      await updateCategory.mutateAsync(payload);
    } else {
      // Create new category
      const payload: CreateCategoryPayload = {
        name: formName,
        slug: formSlug || formName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        parent_id: formParentId,
        description: formDescription || undefined,
        color: formColor || undefined,
        image_url: formImageUrl || undefined,
        sort_order: formSortOrder,
        is_active: formIsActive,
      };
      await createCategory.mutateAsync(payload);
    }

    setIsFormOpen(false);
  };

  // Delete handlers
  const handleDeleteClick = (category: Category) => {
    if (!canDeleteCategories) return;
    setDeleteTargetCategory(category);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!canDeleteCategories) return;
    if (deleteTargetCategory) {
      await deleteCategory.mutateAsync(deleteTargetCategory.id);
    }
    setIsDeleteOpen(false);
    setDeleteTargetCategory(null);
  };

  const handlePageChange = (page: number) => setCurrentPage(page);
  const handleItemsPerPageChange = (items: number) => {
    setItemsPerPage(items);
    setCurrentPage(1);
  };

  return (
    <div className="flex flex-col gap-6">
      <CategoryHeaderPresenter onAddClick={canWriteCategories ? handleAddClick : undefined} />

      <CategorySearchPresenter value={searchQuery} onChange={setSearchQuery} />

      <CategoryTablePresenter
        categories={filteredCategories}
        searchQuery={searchQuery}
        onEdit={canWriteCategories ? handleEditClick : undefined}
        onDelete={canDeleteCategories ? handleDeleteClick : undefined}
        onAddClick={canWriteCategories ? handleAddClick : undefined}
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        itemsPerPage={itemsPerPage}
        onPageChange={handlePageChange}
        onItemsPerPageChange={handleItemsPerPageChange}
      />

      <CategoryFormDialogPresenter
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        category={currentCategory}
        categories={categories}
        formName={formName}
        formSlug={formSlug}
        formParentId={formParentId}
        formDescription={formDescription}
        formColor={formColor}
        formImageUrl={formImageUrl}
        formSortOrder={formSortOrder}
        formIsActive={formIsActive}
        onFormNameChange={setFormName}
        onFormSlugChange={setFormSlug}
        onFormParentIdChange={setFormParentId}
        onFormDescriptionChange={setFormDescription}
        onFormColorChange={setFormColor}
        onFormImageUrlChange={setFormImageUrl}
        onFormSortOrderChange={setFormSortOrder}
        onFormIsActiveChange={setFormIsActive}
        onSubmit={handleSaveCategory}
        isSubmitting={createCategory.isPending || updateCategory.isPending}
      />

      <CategoryDeleteDialogPresenter
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
