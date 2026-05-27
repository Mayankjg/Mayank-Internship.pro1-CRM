"use client";

import { Tag as TagIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TagRowPresenter } from "./tag-row.presenter";
import type { Tag } from "@/types/tag";

interface TagTablePresenterProps {
  tags: Tag[];
  searchQuery: string;
  onEdit: (tag: Tag) => void;
  onDelete: (tag: Tag) => void;
  onAddClick: () => void;
}

export function TagTablePresenter({
  tags,
  searchQuery,
  onEdit,
  onDelete,
  onAddClick,
}: TagTablePresenterProps) {
  if (tags.length === 0 && !searchQuery) {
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

  if (tags.length === 0 && searchQuery) {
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
            <TableHead className="text-left">Tag</TableHead>
            <TableHead className="hidden sm:table-cell text-left">
              Description
            </TableHead>
            <TableHead className="hidden sm:table-cell">Risk</TableHead>
            <TableHead className="hidden sm:table-cell">Webhook</TableHead>
            <TableHead>Used</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tags.map((tag) => (
            <TagRowPresenter
              key={tag.id}
              tag={tag}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
