"use client";

import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import type { UIProduct } from "@/types";
import type { UICategoryWithChildren, UICategory } from "@/types/category";

export interface ProductFormDialogPresenterProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  product: UIProduct | null;
  categories: UICategoryWithChildren[];
  formName: string;
  formSku: string;
  formPrice: string;
  formCurrency: string;
  formUnit: string;
  formTaxRate: string;
  formDescription: string;
  formCategoryId: string | null;
  formIsRecurring: boolean;
  formBillingCycle: string | null;
  formTrialDays: string;
  formStockQty: string;
  formImageUrl: string;
  formIsActive: boolean;
  onFormNameChange: (value: string) => void;
  onFormSkuChange: (value: string) => void;
  onFormPriceChange: (value: string) => void;
  onFormCurrencyChange: (value: string) => void;
  onFormUnitChange: (value: string) => void;
  onFormTaxRateChange: (value: string) => void;
  onFormDescriptionChange: (value: string) => void;
  onFormCategoryIdChange: (value: string | null) => void;
  onFormIsRecurringChange: (value: boolean) => void;
  onFormBillingCycleChange: (value: string | null) => void;
  onFormTrialDaysChange: (value: string) => void;
  onFormStockQtyChange: (value: string) => void;
  onFormImageUrlChange: (value: string) => void;
  onFormIsActiveChange: (value: boolean) => void;
  onSubmit: () => void;
  isSubmitting?: boolean;
}

export function ProductFormDialogPresenter({
  isOpen,
  onOpenChange,
  product,
  categories,
  formName,
  formSku,
  formPrice,
  formCurrency,
  formUnit,
  formTaxRate,
  formDescription,
  formCategoryId,
  formIsRecurring,
  formBillingCycle,
  formTrialDays,
  formStockQty,
  formImageUrl,
  formIsActive,
  onFormNameChange,
  onFormSkuChange,
  onFormPriceChange,
  onFormCurrencyChange,
  onFormUnitChange,
  onFormTaxRateChange,
  onFormDescriptionChange,
  onFormCategoryIdChange,
  onFormIsRecurringChange,
  onFormBillingCycleChange,
  onFormTrialDaysChange,
  onFormStockQtyChange,
  onFormImageUrlChange,
  onFormIsActiveChange,
  onSubmit,
  isSubmitting = false,
}: ProductFormDialogPresenterProps) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit();
  };

  // Flatten categories for dropdown
  const flattenCategories = (cats: UICategoryWithChildren[]): UICategory[] => {
    return cats.reduce((acc, cat) => {
      // Add parent category
      acc.push({
        id: cat.id,
        organization_id: cat.organization_id,
        parent_id: cat.parent_id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        color: cat.color,
        image_url: cat.image_url,
        is_active: cat.is_active,
        sort_order: cat.sort_order,
        created_at: cat.created_at,
        updated_at: cat.updated_at,
      });
      // Add children
      if (cat.children && cat.children.length > 0) {
        acc.push(...cat.children);
      }
      return acc;
    }, [] as UICategory[]);
  };

  const flatCategories = flattenCategories(categories);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white border border-gray-200 p-6 rounded-2xl sm:max-w-2xl w-full shadow-lg max-h-[90vh]">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">
            {product ? "Edit Product" : "New Product"}
          </DialogTitle>
          <DialogDescription className="text-gray-500 text-sm">
            {product
              ? "Update product details and save changes."
              : "Add a new product with complete details."}
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[calc(90vh-200px)] overflow-y-auto scrollbar-hide">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 px-1">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                Basic Information
              </h3>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Product Name *
                  </label>
                  <Input
                    required
                    value={formName}
                    onChange={(e) => onFormNameChange(e.target.value)}
                    placeholder="e.g. Marketing Automation Suite"
                    className="border-gray-200 h-9 rounded-lg focus-visible:ring-1 text-sm bg-white"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    SKU *
                  </label>
                  <Input
                    required
                    value={formSku}
                    onChange={(e) => onFormSkuChange(e.target.value)}
                    placeholder="e.g. MKT-AUTO-002"
                    className="border-gray-200 h-9 rounded-lg focus-visible:ring-1 text-sm bg-white"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Category
                </label>
                <Select
                  value={formCategoryId || "none"}
                  onValueChange={(value) => onFormCategoryIdChange(value === "none" ? null : value)}
                >
                  <SelectTrigger className="border-gray-200 !h-9 rounded-lg text-sm bg-white">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No Category</SelectItem>
                    {flatCategories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Description
                </label>
                <Textarea
                  value={formDescription}
                  onChange={(e) => onFormDescriptionChange(e.target.value)}
                  placeholder="Advanced marketing automation platform..."
                  className="border-gray-200 rounded-lg focus-visible:ring-1 text-sm bg-white min-h-[80px]"
                />
              </div>
            </div>

            {/* Pricing */}
            <div className="space-y-4 pt-4 border-t">
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                Pricing
              </h3>

              <div className="grid grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Price *
                  </label>
                  <Input
                    required
                    type="number"
                    step="0.01"
                    min="0"
                    value={formPrice}
                    onChange={(e) => onFormPriceChange(e.target.value)}
                    placeholder="79.99"
                    className="border-gray-200 h-9 rounded-lg focus-visible:ring-1 text-sm bg-white"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Currency
                  </label>
                  <Select value={formCurrency} onValueChange={onFormCurrencyChange}>
                    <SelectTrigger className="border-gray-200 !h-9 rounded-lg text-sm bg-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="INR">INR</SelectItem>
                      <SelectItem value="USD">USD</SelectItem>
                      <SelectItem value="EUR">EUR</SelectItem>
                      <SelectItem value="GBP">GBP</SelectItem>
                      <SelectItem value="AED">AED</SelectItem>
                      <SelectItem value="SGD">SGD</SelectItem>
                      <SelectItem value="AUD">AUD</SelectItem>
                      <SelectItem value="CAD">CAD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Tax Rate (%)
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    value={formTaxRate}
                    onChange={(e) => onFormTaxRateChange(e.target.value)}
                    placeholder="18"
                    className="border-gray-200 h-9 rounded-lg focus-visible:ring-1 text-sm bg-white"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Unit
                </label>
                <Input
                  value={formUnit}
                  onChange={(e) => onFormUnitChange(e.target.value)}
                  placeholder="e.g. subscription, license, item"
                  className="border-gray-200 h-9 rounded-lg focus-visible:ring-1 text-sm bg-white"
                />
              </div>
            </div>

            {/* Subscription Settings */}
            <div className="space-y-4 pt-4 border-t">
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                Subscription Settings
              </h3>

              <div className="flex items-center justify-between">
                <Label htmlFor="is-recurring" className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Recurring Product
                </Label>
                <Switch
                  id="is-recurring"
                  checked={formIsRecurring}
                  onCheckedChange={onFormIsRecurringChange}
                />
              </div>

              {formIsRecurring && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Billing Cycle
                    </label>
                    <Select
                      value={formBillingCycle || "none"}
                      onValueChange={(value) => onFormBillingCycleChange(value === "none" ? null : value)}
                    >
                      <SelectTrigger className="border-gray-200 !h-9 rounded-lg text-sm bg-white">
                        <SelectValue placeholder="Select billing cycle" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="yearly">Yearly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Trial Days
                    </label>
                    <Input
                      type="number"
                      min="0"
                      value={formTrialDays}
                      onChange={(e) => onFormTrialDaysChange(e.target.value)}
                      placeholder="30"
                      className="border-gray-200 h-9 rounded-lg focus-visible:ring-1 text-sm bg-white"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Inventory & Media */}
            <div className="space-y-4 pt-4 border-t">
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                Inventory & Media
              </h3>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Stock Quantity
                </label>
                <Input
                  type="number"
                  min="0"
                  value={formStockQty}
                  onChange={(e) => onFormStockQtyChange(e.target.value)}
                  placeholder="Leave empty for unlimited"
                  className="border-gray-200 h-9 rounded-lg focus-visible:ring-1 text-sm bg-white"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Image URL
                </label>
                <Input
                  type="url"
                  value={formImageUrl}
                  onChange={(e) => onFormImageUrlChange(e.target.value)}
                  placeholder="https://example.com/images/product.png"
                  className="border-gray-200 h-9 rounded-lg focus-visible:ring-1 text-sm bg-white"
                />
              </div>
            </div>

            {/* Status */}
            <div className="space-y-4 pt-4 border-t">
              <div className="flex items-center justify-between">
                <Label htmlFor="is-active" className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Active Status
                </Label>
                <Switch
                  id="is-active"
                  checked={formIsActive}
                  onCheckedChange={onFormIsActiveChange}
                />
              </div>
            </div>

            <DialogFooter className="mt-4 gap-2 border-t pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
                className="rounded-lg h-9 border-gray-200 cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-black hover:bg-zinc-800 text-white rounded-lg h-9 shadow-sm cursor-pointer"
              >
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isSubmitting ? (product ? "Updating..." : "Creating...") : "Save Product"}
              </Button>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
