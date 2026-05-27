"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { CategoryHeaderPresenter } from "../presenters/category-header.presenter";
import { CategorySearchPresenter } from "../presenters/category-search.presenter";
import { CategoryTablePresenter } from "../presenters/category-table.presenter";
import { CategoryFormDialogPresenter } from "../presenters/category-form-dialog.presenter";
import { CategoryDeleteDialogPresenter } from "../presenters/category-delete-dialog.presenter";
import { sampleCategories, CATEGORY_COLORS } from "@/mocks/categories";
import type { Category } from "@/types/category";

export function CategoryListContainer() {
  const [categories, setCategories] = useState<Category[]>(sampleCategories);
  const [searchQuery, setSearchQuery] = useState("");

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
  const [deleteCategory, setDeleteCategory] = useState<Category | null>(null);

  // Filtered categories
  const filteredCategories = useMemo(() => {
    return categories.filter((category) =>
      category.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [categories, searchQuery]);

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
    setCurrentCategory(null);
    resetForm();
    setIsFormOpen(true);
  };

  // Open edit modal
  const handleEditClick = (category: Category) => {
    setCurrentCategory(category);
    setFormName(category.name);
    setFormSlug(category.slug);
    setFormParentId(category.parent_id);
    setFormDescription(category.description);
    setFormColor(category.color);
    setFormImageUrl(category.image_url);
    setFormSortOrder(category.sort_order);
    setFormIsActive(category.is_active);
    setIsFormOpen(true);
  };

  // Save category
  const handleSaveCategory = () => {
    if (!formName.trim()) {
      toast.error("Name is required");
      return;
    }

    if (currentCategory) {
      setCategories((prev) =>
        prev.map((c) =>
          c.id === currentCategory.id
            ? {
                ...c,
                name: formName,
                slug: formSlug,
                parent_id: formParentId,
                description: formDescription,
                color: formColor,
                image_url: formImageUrl,
                sort_order: formSortOrder,
                is_active: formIsActive,
              }
            : c
        )
      );
      toast.success(`Category "${formName}" updated successfully`);
    } else {
      const newCategory: Category = {
        id: Math.random().toString(36).substr(2, 9),
        name: formName,
        slug: formSlug || formName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        parent_id: formParentId,
        description: formDescription,
        color: formColor,
        image_url: formImageUrl,
        sort_order: formSortOrder,
        is_active: formIsActive,
        createdAt: new Date().toISOString(),
      };
      setCategories((prev) => [newCategory, ...prev]);
      toast.success(`Category "${formName}" created successfully`);
    }

    setIsFormOpen(false);
  };

  // Delete handlers
  const handleDeleteClick = (category: Category) => {
    setDeleteCategory(category);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = () => {
    if (deleteCategory) {
      setCategories((prev) => prev.filter((c) => c.id !== deleteCategory.id));
      toast.success(`Category "${deleteCategory.name}" deleted successfully`);
    }
    setIsDeleteOpen(false);
    setDeleteCategory(null);
  };

  return (
    <div className="flex flex-col gap-6">
      <CategoryHeaderPresenter onAddClick={handleAddClick} />

      <CategorySearchPresenter value={searchQuery} onChange={setSearchQuery} />

      <CategoryTablePresenter
        categories={filteredCategories}
        searchQuery={searchQuery}
        onEdit={handleEditClick}
        onDelete={handleDeleteClick}
        onAddClick={handleAddClick}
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
      />

      <CategoryDeleteDialogPresenter
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
