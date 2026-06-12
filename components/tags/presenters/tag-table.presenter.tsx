import { Tag as TagIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import { TagRowPresenter } from "./tag-row.presenter";
import Pagination from "@/components/shared/pagination";
import type { UITag } from "@/types/tag";

interface TagTablePresenterProps {
  tags: UITag[];
  searchQuery: string;
  isLoading?: boolean;
  onEdit: (tag: UITag) => void;
  onDelete: (tag: UITag) => void;
  onAddClick: () => void;
  // Pagination props
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (items: number) => void;
}

export function TagTablePresenter({
  tags,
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
}: TagTablePresenterProps) {
  // Show empty state only when not loading and no search query
  if (!isLoading && tags.length === 0 && !searchQuery) {
    return (
      <div className="rounded-xl border border-dashed bg-white px-6 py-14 text-center">
        <TagIcon className="mx-auto h-10 w-10 text-muted-foreground/60" />
        <p className="mt-3 text-sm font-medium text-foreground">
          No tags yet
        </p>
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
          Tags help you organize and segment your leads and contacts. Create
          your first tag to get started.
        </p>
        <Button className="mt-5" variant="accent" onClick={onAddClick}>
          <TagIcon className="mr-2 h-4 w-4" />
          Create first tag
        </Button>
      </div>
    );
  }

  // Show no results message only when not loading
  if (!isLoading && tags.length === 0 && searchQuery) {
    return (
      <div className="py-14 text-center text-sm text-muted-foreground bg-white rounded-lg border">
        No tags match "{searchQuery}". Try another search.
      </div>
    );
  }

  return (
    <div className="data-table-container rounded-lg border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-center">Tag</TableHead>
            <TableHead className="hidden sm:table-cell text-center">Slug</TableHead>
            <TableHead className="hidden md:table-cell text-center">Description</TableHead>
            <TableHead className="text-center">Used</TableHead>
            <TableHead className="text-center">Created</TableHead>
            <TableHead className="text-center">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TagTableSkeleton />
          ) : (
            tags.map((tag) => (
              <TagRowPresenter
                key={tag.id}
                tag={tag}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))
          )}
        </TableBody>
      </Table>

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

function TagTableSkeleton() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <TableRow key={i}>
          <TableHead>
            <div className="flex items-center gap-3">
              <Skeleton className="h-7 w-7 rounded-full" />
              <Skeleton className="h-6 w-20 rounded-md" />
            </div>
          </TableHead>
          <TableHead className="hidden sm:table-cell">
            <Skeleton className="h-4 w-24" />
          </TableHead>
          <TableHead className="hidden md:table-cell">
            <Skeleton className="h-4 w-32" />
          </TableHead>
          <TableHead>
            <Skeleton className="h-4 w-8" />
          </TableHead>
          <TableHead>
            <Skeleton className="h-4 w-20" />
          </TableHead>
          <TableHead>
            <div className="flex items-center justify-center gap-1">
              <Skeleton className="h-8 w-8" />
              <Skeleton className="h-8 w-8" />
            </div>
          </TableHead>
        </TableRow>
      ))}
    </>
  );
}
