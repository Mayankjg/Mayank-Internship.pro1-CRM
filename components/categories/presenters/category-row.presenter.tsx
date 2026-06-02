"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import type { Category } from "@/types/category";

export interface CategoryRowPresenterProps {
  category: Category;
  categories: Category[];
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
}

export function CategoryRowPresenter({
  category,
  categories,
  onEdit,
  onDelete,
}: CategoryRowPresenterProps) {
  // Find parent category name
  const parentCategory = category.parent_id
    ? categories.find((c) => c.id === category.parent_id)
    : null;

  return (
    <TableRow className="cursor-pointer">
      <TableCell className="text-left">
        <div className="flex items-center gap-3">
          <div
            className="h-6 w-6 shrink-0 rounded-full border shadow-sm"
            style={{ backgroundColor: category.color ?? undefined }}
          />
          <span className="font-semibold text-foreground">{category.name}</span>
        </div>
      </TableCell>
      <TableCell className="hidden sm:table-cell">
        <span className="text-muted-foreground text-xs-plus">
          {category.description || "—"}
        </span>
      </TableCell>
      <TableCell className="hidden md:table-cell">
        {parentCategory ? (
          <Badge variant="outline">{parentCategory.name}</Badge>
        ) : (
          <span className="text-muted-foreground">—</span>
        )}
      </TableCell>
      <TableCell>
        <span className="tabular-nums text-muted-foreground">{category.sort_order}</span>
      </TableCell>
      <TableCell>
        <Badge variant={category.is_active ? "active" : "inactive"}>
          {category.is_active ? "Active" : "Inactive"}
        </Badge>
      </TableCell>
      <TableCell>
        <div className="flex items-center justify-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(category);
            }}
            className="cursor-pointer"
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(category);
            }}
            className="text-destructive hover:text-destructive cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}
