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

  // Convert hex color to light background and dark text (like source badges)
  const getCategoryStyles = (color: string | null) => {
    const baseColor = color || "#64748b";
    
    // Convert hex to RGB
    const hex = baseColor.replace("#", "");
    const r = Number.parseInt(hex.substring(0, 2), 16);
    const g = Number.parseInt(hex.substring(2, 4), 16);
    const b = Number.parseInt(hex.substring(4, 6), 16);
    
    return {
      backgroundColor: `rgba(${r}, ${g}, ${b}, 0.1)`, // 10% opacity for light background
      color: baseColor, // Full color for text
      borderColor: `rgba(${r}, ${g}, ${b}, 0.2)`, // 20% opacity for border
    };
  };

  const categoryStyles = getCategoryStyles(category.color);

  return (
    <TableRow className="cursor-pointer">
      <TableCell className="text-center">
        <Badge style={categoryStyles}>
          {category.name}
        </Badge>
      </TableCell>
      <TableCell className="hidden sm:table-cell text-center">
        <span>
          {category.description || "—"}
        </span>
      </TableCell>
      <TableCell className="hidden md:table-cell text-center">
        {parentCategory ? (
          <Badge variant="outline">{parentCategory.name}</Badge>
        ) : (
          <span className="text-muted-foreground">—</span>
        )}
      </TableCell>
      <TableCell className="text-center">
        <span>{category.sort_order}</span>
      </TableCell>
      <TableCell className="text-center">
        <Badge variant={category.is_active ? "active" : "inactive"}>
          {category.is_active ? "Active" : "Inactive"}
        </Badge>
      </TableCell>
      <TableCell className="text-center">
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
