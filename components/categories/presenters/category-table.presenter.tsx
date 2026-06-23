import { Tags } from "lucide-react";
import { Table, TableHeader, TableBody, TableHead, TableRow } from "@/components/ui/table";
import { CategoryRowPresenter } from "./category-row.presenter";
import Pagination from "@/components/shared/pagination";
import { EmptyState, NoResultsState } from "@/components/shared/empty-state";
import type { Category } from "@/types/category";

export interface CategoryTablePresenterProps {
  categories: Category[];
  searchQuery: string;
  isLoading?: boolean;
  onEdit?: (category: Category) => void;
  onDelete?: (category: Category) => void;
  onAddClick?: () => void;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (items: number) => void;
}

export function CategoryTablePresenter({
  categories,
  searchQuery,
  isLoading = false,
  onEdit,
  onDelete,
  onAddClick,
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
}: CategoryTablePresenterProps) {
  const showActions = Boolean(onEdit || onDelete);

  if (!isLoading && categories.length === 0 && !searchQuery) {
    return (
      <EmptyState
        icon={Tags}
        title="No categories yet"
        description="Organize your products with categories. Create hierarchical categories to better manage your product catalog."
        actionLabel={onAddClick ? "Create first category" : undefined}
        onAction={onAddClick}
      />
    );
  }

  if (!isLoading && categories.length === 0 && searchQuery) {
    return <NoResultsState searchQuery={searchQuery} entityName="categories" />;
  }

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
              {showActions && <TableHead className="text-center">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((category) => (
              <CategoryRowPresenter
                key={category.id}
                category={category}
                categories={categories}
                onEdit={onEdit}
                onDelete={onDelete}
                showActions={showActions}
              />
            ))}
          </TableBody>
        </Table>
      </div>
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