"use client";

import { Package } from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductRowPresenter } from "./product-row.presenter";
import Pagination from "@/components/shared/pagination";
import { EmptyState, NoResultsState } from "@/components/shared/empty-state";
import type { UIProduct } from "@/types";

export interface ProductTablePresenterProps {
  products: UIProduct[];
  searchQuery: string;
  isLoading: boolean;
  onEdit?: (product: UIProduct) => void;
  onDelete?: (product: UIProduct) => void;
  onAddClick?: () => void;
  // Pagination props
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (items: number) => void;
}

export function ProductTablePresenter({
  products,
  searchQuery,
  isLoading,
  onEdit,
  onDelete,
  onAddClick,
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
}: ProductTablePresenterProps) {
  const showActions = Boolean(onEdit || onDelete);
  // Show empty state only when not loading and no search query
  if (!isLoading && products.length === 0 && !searchQuery) {
    return (
      <EmptyState
        icon={Package}
        title="No products yet"
        description="Start building your product catalog. Add products with pricing, descriptions, and inventory to streamline your sales process."
        actionLabel={onAddClick ? "Create first product" : undefined}
        onAction={onAddClick}
      />
    );
  }

  // Show no results message only when not loading
  if (!isLoading && products.length === 0 && searchQuery) {
    return <NoResultsState searchQuery={searchQuery} entityName="products" />;
  }

  return (
    <div className="bg-white border border-[#e2e6f0] overflow-hidden shadow-sm">
      <div className="data-table-container">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-center">Name</TableHead>
              <TableHead className="text-center">SKU</TableHead>
              <TableHead className="text-center">Price</TableHead>
              <TableHead className="text-center">Category</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-center">Created</TableHead>
              {showActions && <TableHead className="text-center">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <ProductTableSkeleton />
            ) : (
              products.map((product) => (
                <ProductRowPresenter
                  key={product.id}
                  product={product}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  showActions={showActions}
                />
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        itemsPerPage={itemsPerPage}
        onPageChange={onPageChange}
        onItemsPerPageChange={onItemsPerPageChange}
      />
    </div>
  );
}

function ProductTableSkeleton() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <TableRow key={i}>
          <TableCell><Skeleton className="h-10 w-40" /></TableCell>
          <TableCell><Skeleton className="h-8 w-24" /></TableCell>
          <TableCell><Skeleton className="h-8 w-20" /></TableCell>
          <TableCell><Skeleton className="h-6 w-28" /></TableCell>
          <TableCell><Skeleton className="h-6 w-20" /></TableCell>
          <TableCell><Skeleton className="h-8 w-24" /></TableCell>
          <TableCell><Skeleton className="h-8 w-28" /></TableCell>
        </TableRow>
      ))}
    </>
  );
}
