"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TableCell, TableRow } from "@/components/ui/table";
import type { Product } from "@/types/product";

export interface ProductRowPresenterProps {
  product: Product;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}

export function ProductRowPresenter({ product, onEdit, onDelete }: ProductRowPresenterProps) {
  return (
    <TableRow className="cursor-pointer">
      <TableCell className="font-semibold text-foreground">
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
      <TableCell className="text-muted-foreground font-medium">
        {product.createdAt}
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
