"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { ProductHeaderPresenter } from "../presenters/product-header.presenter";
import { ProductSearchPresenter } from "../presenters/product-search.presenter";
import { ProductTablePresenter } from "../presenters/product-table.presenter";
import { ProductFormDialogPresenter } from "../presenters/product-form-dialog.presenter";
import { ProductDeleteDialogPresenter } from "../presenters/product-delete-dialog.presenter";
import { sampleProducts } from "@/mocks/products";
import type { Product } from "@/types/product";

export function ProductListContainer() {
  const [products, setProducts] = useState<Product[]>(sampleProducts);
  const [searchQuery, setSearchQuery] = useState("");

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Product | null>(null);
  const [formName, setFormName] = useState("");
  const [formActive, setFormActive] = useState(true);
  const [formDate, setFormDate] = useState("");

  // Delete dialog state
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteProduct, setDeleteProduct] = useState<Product | null>(null);

  // Filtered products
  const filteredProducts = useMemo(() => {
    return products.filter((product) =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [products, searchQuery]);

  // Open add modal
  const handleAddClick = () => {
    const today = new Date();
    const formattedDate = `${today.getMonth() + 1}/${today.getDate()}/${today.getFullYear()}`;

    setCurrentProduct(null);
    setFormName("");
    setFormActive(true);
    setFormDate(formattedDate);
    setIsFormOpen(true);
  };

  // Open edit modal
  const handleEditClick = (product: Product) => {
    setCurrentProduct(product);
    setFormName(product.name);
    setFormActive(product.active);
    setFormDate(product.createdAt);
    setIsFormOpen(true);
  };

  // Save product
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formName.trim()) {
      toast.error("Product name is required");
      return;
    }

    let dateStr = formDate.trim();
    if (!dateStr) {
      const today = new Date();
      dateStr = `${today.getMonth() + 1}/${today.getDate()}/${today.getFullYear()}`;
    }

    if (currentProduct) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === currentProduct.id
            ? { ...p, name: formName, active: formActive, createdAt: dateStr }
            : p
        )
      );
      toast.success(`Product "${formName}" updated successfully`);
    } else {
      const newProduct: Product = {
        id: Math.random().toString(36).substr(2, 9),
        name: formName,
        active: formActive,
        createdAt: dateStr,
      };
      setProducts((prev) => [newProduct, ...prev]);
      toast.success(`Product "${formName}" created successfully`);
    }

    setIsFormOpen(false);
  };

  // Delete handlers
  const handleDeleteClick = (product: Product) => {
    setDeleteProduct(product);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = () => {
    if (deleteProduct) {
      setProducts((prev) => prev.filter((p) => p.id !== deleteProduct.id));
      toast.success(`Product "${deleteProduct.name}" deleted successfully`);
    }
    setIsDeleteOpen(false);
    setDeleteProduct(null);
  };

  return (
    <div className="flex flex-col gap-6">
      <ProductHeaderPresenter onAddClick={handleAddClick} />

      <ProductSearchPresenter value={searchQuery} onChange={setSearchQuery} />

      <ProductTablePresenter
        products={filteredProducts}
        searchQuery={searchQuery}
        onEdit={handleEditClick}
        onDelete={handleDeleteClick}
      />

      <ProductFormDialogPresenter
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        product={currentProduct}
        formName={formName}
        onFormNameChange={setFormName}
        onSubmit={handleSaveProduct}
      />

      <ProductDeleteDialogPresenter
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
