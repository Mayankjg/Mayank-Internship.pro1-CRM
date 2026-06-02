"use client";

import { Tags, Plus } from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { CategoryRowPresenter } from "./category-row.presenter";
import type { Category } from "@/types/category";

export interface CategoryTablePresenterProps {
  categories: Category[];
  searchQuery: string;
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => void;
  onAddClick: () => void;
}

export function CategoryTablePresenter({
  categories,
  searchQuery,
  onEdit,
  onDelete,
  onAddClick,
}: CategoryTablePresenterProps) {
  return (
    <div className="bg-white border border-[#e2e6f0] overflow-hidden shadow-sm rounded-lg">
      <div className="data-table-container">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-center">Name</TableHead>
              <TableHead className="hidden sm:table-cell text-center">Description</TableHead>
              <TableHead className="hidden md:table-cell text-center">Parent</TableHead>
              <TableHead className="text-center">Order</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.length > 0 ? (
              categories.map((category) => (
                <CategoryRowPresenter
                  key={category.id}
                  category={category}
                  categories={categories}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <Tags className="h-8 w-8 text-muted-foreground/50" />
                    <p className="text-sm text-muted-foreground">
                      {searchQuery.trim()
                        ? `No categories match "${searchQuery}"`
                        : "No categories yet."}
                    </p>
                    {!searchQuery.trim() && (
                      <Button variant="outline" onClick={onAddClick}>
                        <Plus className="mr-2 h-4 w-4" />
                        Create Category
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
