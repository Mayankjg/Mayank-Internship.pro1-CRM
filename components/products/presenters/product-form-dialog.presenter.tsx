"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import type { Product } from "@/types/product";

export interface ProductFormDialogPresenterProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | null;
  formName: string;
  onFormNameChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function ProductFormDialogPresenter({
  isOpen,
  onOpenChange,
  product,
  formName,
  onFormNameChange,
  onSubmit,
}: ProductFormDialogPresenterProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white border border-gray-200 p-6 rounded-2xl sm:max-w-lg w-full shadow-lg">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">
            {product ? "Edit Product" : "New Product"}
          </DialogTitle>
          <DialogDescription className="text-gray-500 text-sm">
            {product
              ? "Update product details and save changes."
              : "Add a new product available to be associated with CRM leads."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Product Name
            </label>
            <Input
              required
              value={formName}
              onChange={(e) => onFormNameChange(e.target.value)}
              onFocus={(e) => {
                const target = e.target;
                setTimeout(() => {
                  target.setSelectionRange(target.value.length, target.value.length);
                }, 0);
              }}
              placeholder="e.g. Bronze Partner"
              className="border-gray-200 h-9 rounded-lg focus-visible:ring-1 text-sm bg-white"
            />
          </div>

          <DialogFooter className="mt-4 gap-2 border-t pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="rounded-lg h-9 border-gray-200 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-black hover:bg-zinc-800 text-white rounded-lg h-9 shadow-sm cursor-pointer"
            >
              Save Product
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
