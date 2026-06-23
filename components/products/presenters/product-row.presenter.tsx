"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TableCell, TableRow } from "@/components/ui/table";
import type { UIProduct } from "@/types";

const CATEGORY_COLORS = ["blue", "green", "purple", "pink", "orange", "amber", "cyan", "emerald"] as const;

function getCategoryColor(name: string): typeof CATEGORY_COLORS[number] {
  const hash = name.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return CATEGORY_COLORS[hash % CATEGORY_COLORS.length];
}

export interface ProductRowPresenterProps {
  product: UIProduct;
  onEdit?: (product: UIProduct) => void;
  onDelete?: (product: UIProduct) => void;
  showActions?: boolean;
}

export function ProductRowPresenter({ product, onEdit, onDelete, showActions = Boolean(onEdit || onDelete) }: ProductRowPresenterProps) {
  const formatDate = (isoDate: string) => {
    const date = new Date(isoDate);
    return `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
  };

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
    }).format(price);
  };

  return (
    <TableRow className="cursor-pointer">
      <TableCell className="text-center">{product.name}</TableCell>
      <TableCell className="text-center">{product.sku}</TableCell>
      <TableCell className="text-center">{formatPrice(product.price, product.currency)}</TableCell>
      <TableCell className="text-center">
        {product.category_name ? (
          <Badge variant={getCategoryColor(product.category_name)}>{product.category_name}</Badge>
        ) : (
          <span className="text-muted-foreground">-</span>
        )}
      </TableCell>
      <TableCell className="text-center">
        <Badge variant={product.is_active ? "active" : "inactive"}>{product.is_active ? "Active" : "Inactive"}</Badge>
      </TableCell>
      <TableCell className="text-center">{formatDate(product.created_at)}</TableCell>
      {showActions && (
        <TableCell className="text-center">
          <div className="flex items-center justify-center gap-2">
            {onEdit && (
              <button
                onClick={() => onEdit(product)}
                title={`Edit ${product.name}`}
                className="w-8 h-8 rounded-lg border border-[#e2e6f0] bg-white hover:bg-[#f4f6fb] transition-all duration-150 flex items-center justify-center text-[#7a84a0] cursor-pointer"
              >
                <Pencil className="h-4 w-4" />
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(product)}
                title={`Delete ${product.name}`}
                className="w-8 h-8 rounded-lg border border-[#e2e6f0] bg-white hover:bg-red-50 transition-all duration-150 flex items-center justify-center text-red-500 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </TableCell>
      )}
    </TableRow>
  );
}