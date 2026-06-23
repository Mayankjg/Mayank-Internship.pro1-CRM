"use client";

import { useState, useMemo } from "react";
import { ProductHeaderPresenter } from "../presenters/product-header.presenter";
import { ProductSearchPresenter } from "../presenters/product-search.presenter";
import { ProductTablePresenter } from "../presenters/product-table.presenter";
import { ProductFormDialogPresenter } from "../presenters/product-form-dialog.presenter";
import { ProductDeleteDialogPresenter } from "../presenters/product-delete-dialog.presenter";
import type { UIProduct } from "@/types";
import {
  useProducts,
  useCreateProduct,
  useUpdateProduct,
  useDeleteProduct,
  type ListProductsParams,
  type CreateProductPayload,
  type UpdateProductPayload,
} from "@/hooks/use-product";
import { useOrgStore } from "@/stores/org-store";
import { useCurrentPermissions } from "@/hooks/use-current-permissions";

export function ProductListContainer() {
  // Get organization ID from store
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId = activeOrg?.id || "";
  const { getModuleCapabilities } = useCurrentPermissions();
  const productCapabilities = getModuleCapabilities("products");
  const canWriteProducts = productCapabilities.write;
  const canDeleteProducts = productCapabilities.delete;

  const [searchQuery, setSearchQuery] = useState("");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);

  // Build API params
  const apiParams = useMemo<ListProductsParams>(() => {
    const params: ListProductsParams = {
      page: currentPage,
      limit: itemsPerPage,
    };
    if (searchQuery.trim()) {
      params.search = searchQuery.trim();
    }
    return params;
  }, [currentPage, itemsPerPage, searchQuery]);

  // Fetch products from API
  const productsQuery = useProducts(orgId, apiParams);
  const products = productsQuery.data?.products || [];
  const pagination = productsQuery.data?.pagination;

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<UIProduct | null>(null);
  const [formName, setFormName] = useState("");
  const [formSku, setFormSku] = useState("");
  const [formPrice, setFormPrice] = useState("");
  const [formCurrency, setFormCurrency] = useState("INR");
  const [formUnit, setFormUnit] = useState("");
  const [formTaxRate, setFormTaxRate] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formCategoryId, setFormCategoryId] = useState<string | null>(null);
  const [formIsRecurring, setFormIsRecurring] = useState(false);
  const [formBillingCycle, setFormBillingCycle] = useState<string | null>(null);
  const [formTrialDays, setFormTrialDays] = useState("");
  const [formStockQty, setFormStockQty] = useState("");
  const [formImageUrl, setFormImageUrl] = useState("");
  const [formIsActive, setFormIsActive] = useState(true);

  // Delete dialog state
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteProduct, setDeleteProduct] = useState<UIProduct | null>(null);

  const createProduct = useCreateProduct(orgId);
  const updateProduct = useUpdateProduct(orgId, currentProduct?.id || "");
  const deleteProductMutation = useDeleteProduct(orgId);

  // Fetch categories for dropdown
  const { useCategories } = require("@/hooks/use-category");
  const categoriesQuery = useCategories(orgId);
  const categories = categoriesQuery.data?.categories || [];

  // Use server-provided pagination
  const totalItems = pagination?.total || products.length;
  const totalPages = pagination?.total_pages || Math.ceil(totalItems / itemsPerPage);

  // Pagination handlers - reset to page 1 when search changes
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleItemsPerPageChange = (items: number) => {
    setItemsPerPage(items);
    setCurrentPage(1);
  };

  // Reset form
  const resetForm = () => {
    setFormName("");
    setFormSku("");
    setFormPrice("");
    setFormCurrency("INR");
    setFormUnit("");
    setFormTaxRate("");
    setFormDescription("");
    setFormCategoryId(null);
    setFormIsRecurring(false);
    setFormBillingCycle(null);
    setFormTrialDays("");
    setFormStockQty("");
    setFormImageUrl("");
    setFormIsActive(true);
  };

  // Open add modal
  const handleAddClick = () => {
    if (!canWriteProducts) return;
    setCurrentProduct(null);
    resetForm();
    setIsFormOpen(true);
  };

  // Open edit modal
  const handleEditClick = (product: UIProduct) => {
    if (!canWriteProducts) return;
    setCurrentProduct(product);
    setFormName(product.name);
    setFormSku(product.sku);
    setFormPrice(product.price.toString());
    setFormCurrency(product.currency);
    setFormUnit(product.unit || "");
    setFormTaxRate(product.tax_rate.toString());
    setFormDescription(product.description || "");
    setFormCategoryId(product.category_id);
    setFormIsRecurring(product.is_recurring);
    setFormBillingCycle(product.billing_cycle);
    setFormTrialDays(product.trial_days?.toString() || "");
    setFormStockQty(product.stock_qty?.toString() || "");
    setFormImageUrl(product.image_url || "");
    setFormIsActive(product.is_active);
    setIsFormOpen(true);
  };

  // Save product
  const handleSaveProduct = async () => {
    if (!canWriteProducts) return;
    if (!formName.trim() || !formSku.trim() || !formPrice.trim()) {
      return; // Hook will show error toast
    }

    if (currentProduct) {
      // Update existing product
      const payload: UpdateProductPayload = {
        name: formName,
        sku: formSku,
        price: parseFloat(formPrice),
        currency: formCurrency,
        unit: formUnit || undefined,
        tax_rate: formTaxRate ? parseFloat(formTaxRate) : undefined,
        description: formDescription || undefined,
        category_id: formCategoryId,
        is_recurring: formIsRecurring,
        billing_cycle: formBillingCycle || undefined,
        trial_days: formTrialDays ? parseInt(formTrialDays) : undefined,
        stock_qty: formStockQty ? parseInt(formStockQty) : undefined,
        image_url: formImageUrl || undefined,
        is_active: formIsActive,
      };
      await updateProduct.mutateAsync(payload);
    } else {
      // Create new product
      const payload: CreateProductPayload = {
        name: formName,
        sku: formSku,
        price: parseFloat(formPrice),
        currency: formCurrency,
        unit: formUnit || undefined,
        tax_rate: formTaxRate ? parseFloat(formTaxRate) : undefined,
        description: formDescription || undefined,
        category_id: formCategoryId,
        is_recurring: formIsRecurring,
        billing_cycle: formBillingCycle || undefined,
        trial_days: formTrialDays ? parseInt(formTrialDays) : undefined,
        stock_qty: formStockQty ? parseInt(formStockQty) : undefined,
        image_url: formImageUrl || undefined,
        is_active: formIsActive,
      };
      await createProduct.mutateAsync(payload);
    }

    setIsFormOpen(false);
  };

  // Delete handlers
  const handleDeleteClick = (product: UIProduct) => {
    if (!canDeleteProducts) return;
    setDeleteProduct(product);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!canDeleteProducts) return;
    if (deleteProduct) {
      await deleteProductMutation.mutateAsync(deleteProduct.id);
    }
    setIsDeleteOpen(false);
    setDeleteProduct(null);
  };

  return (
    <div className="flex flex-col gap-6">
      <ProductHeaderPresenter onAddClick={canWriteProducts ? handleAddClick : undefined} />

      <ProductSearchPresenter value={searchQuery} onChange={handleSearchChange} />

      <ProductTablePresenter
        products={products}
        searchQuery={searchQuery}
        isLoading={productsQuery.isLoading}
        onEdit={canWriteProducts ? handleEditClick : undefined}
        onDelete={canDeleteProducts ? handleDeleteClick : undefined}
        onAddClick={canWriteProducts ? handleAddClick : undefined}
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        itemsPerPage={itemsPerPage}
        onPageChange={handlePageChange}
        onItemsPerPageChange={handleItemsPerPageChange}
      />

      <ProductFormDialogPresenter
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        product={currentProduct}
        categories={categories}
        formName={formName}
        formSku={formSku}
        formPrice={formPrice}
        formCurrency={formCurrency}
        formUnit={formUnit}
        formTaxRate={formTaxRate}
        formDescription={formDescription}
        formCategoryId={formCategoryId}
        formIsRecurring={formIsRecurring}
        formBillingCycle={formBillingCycle}
        formTrialDays={formTrialDays}
        formStockQty={formStockQty}
        formImageUrl={formImageUrl}
        formIsActive={formIsActive}
        onFormNameChange={setFormName}
        onFormSkuChange={setFormSku}
        onFormPriceChange={setFormPrice}
        onFormCurrencyChange={setFormCurrency}
        onFormUnitChange={setFormUnit}
        onFormTaxRateChange={setFormTaxRate}
        onFormDescriptionChange={setFormDescription}
        onFormCategoryIdChange={setFormCategoryId}
        onFormIsRecurringChange={setFormIsRecurring}
        onFormBillingCycleChange={setFormBillingCycle}
        onFormTrialDaysChange={setFormTrialDays}
        onFormStockQtyChange={setFormStockQty}
        onFormImageUrlChange={setFormImageUrl}
        onFormIsActiveChange={setFormIsActive}
        onSubmit={handleSaveProduct}
        isSubmitting={currentProduct ? updateProduct.isPending : createProduct.isPending}
      />

      <ProductDeleteDialogPresenter
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
