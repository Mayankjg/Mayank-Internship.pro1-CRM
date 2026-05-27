"use client";

import React, { useState, useMemo } from "react";
import { toast } from "sonner";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Package,
  Calendar,
  X,
} from "lucide-react";

// UI Imports
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

// Product Interface
interface Product {
  id: string;
  name: string;
  active: boolean;
  createdAt: string; // MM/DD/YYYY format matching the image
}

// Initial Mock Data matching the image
const INITIAL_PRODUCTS: Product[] = [
  { id: "1", name: "4999 Challange", active: true, createdAt: "4/10/2026" },
  { id: "2", name: "Bronze Partner", active: true, createdAt: "4/10/2026" },
  { id: "3", name: "Direct Ordering", active: true, createdAt: "5/6/2026" },
  { id: "4", name: "Free Partner Program", active: true, createdAt: "4/10/2026" },
  { id: "5", name: "Gold Partner", active: true, createdAt: "4/10/2026" },
  { id: "6", name: "Online Ordering", active: true, createdAt: "4/7/2026" },
  { id: "7", name: "POS", active: true, createdAt: "4/7/2026" },
  { id: "8", name: "White Label", active: true, createdAt: "4/27/2026" },
  { id: "9", name: "Enterprise Custom SLA", active: false, createdAt: "3/15/2026" },
  { id: "10", name: "API Access Standard", active: false, createdAt: "2/28/2026" },
];

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [searchQuery, setSearchQuery] = useState("");

  // Modal Dialogs States
  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Product | null>(null);

  // Form Field States
  const [formName, setFormName] = useState("");
  const [formActive, setFormActive] = useState(true);
  const [formDate, setFormDate] = useState("");

  // Delete dialog State
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteProductId, setDeleteProductId] = useState<string | null>(null);

  // Search Filtered products calculation
  const filteredProducts = useMemo(() => {
    return products.filter((product) =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [products, searchQuery]);

  // Open Form modal for Add Product
  const openAddModal = () => {
    const today = new Date();
    const formattedDate = `${today.getMonth() + 1}/${today.getDate()}/${today.getFullYear()}`;
    
    setCurrentProduct(null);
    setFormName("");
    setFormActive(true);
    setFormDate(formattedDate);
    setIsAddEditOpen(true);
  };

  // Open Form modal for Edit Product
  const openEditModal = (product: Product) => {
    setCurrentProduct(product);
    setFormName(product.name);
    setFormActive(product.active);
    setFormDate(product.createdAt);
    setIsAddEditOpen(true);
  };

  // Save Add/Edit Product
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formName.trim()) {
      toast.error("Product name is required");
      return;
    }

    // Format date simple validation or parsing
    let dateStr = formDate.trim();
    if (!dateStr) {
      const today = new Date();
      dateStr = `${today.getMonth() + 1}/${today.getDate()}/${today.getFullYear()}`;
    }

    if (currentProduct) {
      // Edit mode
      setProducts((prev) =>
        prev.map((p) =>
          p.id === currentProduct.id
            ? {
                ...p,
                name: formName,
                active: formActive,
                createdAt: dateStr,
              }
            : p
        )
      );
      toast.success(`Product "${formName}" updated successfully`);
    } else {
      // Add mode
      const newProduct: Product = {
        id: Math.random().toString(36).substr(2, 9),
        name: formName,
        active: formActive,
        createdAt: dateStr,
      };
      setProducts((prev) => [newProduct, ...prev]);
      toast.success(`Product "${formName}" created successfully`);
    }

    setIsAddEditOpen(false);
  };

  // Delete Product trigger
  const triggerDelete = (id: string) => {
    setDeleteProductId(id);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = () => {
    if (deleteProductId) {
      const productToDelete = products.find((p) => p.id === deleteProductId);
      setProducts((prev) => prev.filter((p) => p.id !== deleteProductId));
      toast.success(`Product "${productToDelete?.name}" deleted successfully`);
    }
    setIsDeleteOpen(false);
    setDeleteProductId(null);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Package className="h-6 w-6 text-gray-900" />
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">Products</h1>
          </div>
          <p className="text-gray-500 mt-1">Manage products that can be associated with leads.</p>
        </div>
        <Button
          onClick={openAddModal}
          className="bg-black hover:bg-zinc-800 text-white rounded-lg px-4 h-9 shadow-sm cursor-pointer"
        >
          <Plus className="h-4 w-4 mr-1" /> New Product
        </Button>
      </div>

      {/* Search Filter section */}
      <div className="relative max-w-sm">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search products..."
          className="pl-9 bg-white border-gray-200 h-9 rounded-lg text-sm"
        />
      </div>

      {/* Table section */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-xs overflow-hidden">
        <Table>
          <TableHeader className="bg-gray-50/70 border-b border-gray-200">
            <TableRow>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wider py-3.5 pl-6">
                Name
              </TableHead>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Status
              </TableHead>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Created
              </TableHead>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wider text-right pr-6">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <TableRow
                  key={product.id}
                  className="hover:bg-gray-50/50 border-b border-gray-100 last:border-b-0 transition-colors"
                >
                  <TableCell className="py-4 pl-6 font-semibold text-gray-900">
                    {product.name}
                  </TableCell>
                  <TableCell>
                    {product.active ? (
                      <Badge
                        variant="default"
                        className="bg-zinc-950 text-white hover:bg-zinc-900 h-5 font-semibold text-[10px] uppercase tracking-wider px-2.5 rounded-full"
                      >
                        Active
                      </Badge>
                    ) : (
                      <Badge
                        variant="outline"
                        className="bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-100/80 h-5 font-semibold text-[10px] uppercase tracking-wider px-2.5 rounded-full"
                      >
                        Inactive
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-gray-600 font-medium">{product.createdAt}</TableCell>
                  <TableCell className="text-right pr-6 space-x-2">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => openEditModal(product)}
                      title={`Edit ${product.name}`}
                      className="text-gray-600 hover:text-gray-700 hover:bg-gray-100 rounded-md cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => triggerDelete(product.id)}
                      title={`Delete ${product.name}`}
                      className="text-red-500 hover:text-red-600 hover:bg-red-50 rounded-md cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-12 text-gray-400">
                  <Package className="mx-auto h-8 w-8 text-gray-300 mb-2" />
                  No products found matching "{searchQuery}"
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Add / Edit Product Modal Dialog */}
      <Dialog open={isAddEditOpen} onOpenChange={setIsAddEditOpen}>
        <DialogContent className="bg-white border border-gray-200 p-6 rounded-2xl sm:max-w-lg w-full shadow-lg">
          <DialogHeader className="mb-4">
            <DialogTitle className="text-xl font-bold text-gray-900">
              {currentProduct ? "Edit Product" : "New Product"}
            </DialogTitle>
            <DialogDescription className="text-gray-500 text-sm">
              {currentProduct
                ? "Update product details and save changes."
                : "Add a new product available to be associated with CRM leads."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveProduct} className="flex flex-col gap-4">
            {/* Name Field */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Product Name
              </label>
              <Input
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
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

            {/* Created Date Field */}
            {/* <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Creation Date (MM/DD/YYYY)
              </label>
              <div className="relative">
                <Calendar className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  placeholder="e.g. 4/10/2026"
                  className="pl-9 border-gray-200 h-9 rounded-lg focus-visible:ring-1 text-sm bg-white"
                />
              </div>
            </div> */}

            {/* Active Status */}
            {/* <div className="flex items-center gap-3 pt-2">
              <Switch
                id="product-active"
                checked={formActive}
                onCheckedChange={setFormActive}
                size="sm"
              />
              <label htmlFor="product-active" className="text-sm font-semibold text-gray-600 cursor-pointer">
                Product is Active
              </label>
            </div> */}

            {/* Form Footer */}
            <DialogFooter className="mt-4 gap-2 border-t pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddEditOpen(false)}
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

      {/* Delete Confirmation Modal Dialog */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="bg-white border border-gray-200 p-6 rounded-2xl sm:max-w-md w-full shadow-lg">
          <DialogHeader className="mb-4">
            <DialogTitle className="text-lg font-bold text-red-600 flex items-center gap-1.5">
              <Trash2 className="h-5 w-5" /> Delete Product
            </DialogTitle>
            <DialogDescription className="text-gray-500 text-sm mt-2">
              Are you sure you want to delete this product? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsDeleteOpen(false)}
              className="rounded-lg h-9 border-gray-200 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleConfirmDelete}
              className="bg-red-600 hover:bg-red-700 text-white rounded-lg h-9 shadow-sm cursor-pointer"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}