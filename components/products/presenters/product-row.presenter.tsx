"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TableCell, TableRow } from "@/components/ui/table";
import type { UIProduct } from "@/types";

export interface ProductRowPresenterProps {
  product: UIProduct;
  onEdit: (product: UIProduct) => void;
  onDelete: (product: UIProduct) => void;
}

export function ProductRowPresenter({ product, onEdit, onDelete }: ProductRowPresenterProps) {
  // Format date from ISO string
  const formatDate = (isoDate: string) => {
    const date = new Date(isoDate);
    return `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
  };

  // Format price
  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
    }).format(price);
  };

  return (
    <TableRow className="cursor-pointer">
      <TableCell className="font-semibold text-foreground">
        {product.name}
      </TableCell>
      <TableCell className="text-muted-foreground font-medium">
        {product.sku}
      </TableCell>
      <TableCell className="font-medium">
        {formatPrice(product.price, product.currency)}
      </TableCell>
      <TableCell>
        {product.category_name ? (
          <Badge variant="outline">{product.category_name}</Badge>
        ) : (
          <span className="text-muted-foreground text-sm">—</span>
        )}
      </TableCell>
      <TableCell>
        <Badge variant={product.is_active ? "active" : "inactive"}>
          {product.is_active ? "Active" : "Inactive"}
        </Badge>
      </TableCell>
      <TableCell className="text-muted-foreground font-medium">
        {formatDate(product.created_at)}
      </TableCell>
      <TableCell>
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => onEdit(product)}
            title={`Edit ${product.name}`}
            className="w-8 h-8 rounded-lg border border-[#e2e6f0] bg-white hover:bg-[#f4f6fb] transition-all duration-150 flex items-center justify-center text-[#7a84a0] cursor-pointer"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            onClick={() => onDelete(product)}
            title={`Delete ${product.name}`}
            className="w-8 h-8 rounded-lg border border-[#e2e6f0] bg-white hover:bg-red-50 transition-all duration-150 flex items-center justify-center text-red-500 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </TableCell>
    </TableRow>
  );
}
