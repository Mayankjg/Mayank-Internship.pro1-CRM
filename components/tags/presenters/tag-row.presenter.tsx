"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { UITag } from "@/types/tag";

interface TagRowPresenterProps {
  tag: UITag;
  onEdit: (tag: UITag) => void;
  onDelete: (tag: UITag) => void;
}

export function TagRowPresenter({
  tag,
  onEdit,
  onDelete,
}: TagRowPresenterProps) {
  // Format date for display
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <TableRow className="cursor-pointer">
      <TableCell className="text-left">
        <div className="flex items-center gap-3">
          <div
            className="h-7 w-7 shrink-0 rounded-full border shadow-sm"
            style={{ backgroundColor: tag.color || "#64748b" }}
          />
          <span
            className="inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium text-white shadow-sm"
            style={{ backgroundColor: tag.color || "#64748b" }}
          >
            {tag.name}
          </span>
        </div>
      </TableCell>
      <TableCell className="hidden sm:table-cell max-w-[200px]">
        <span className="text-muted-foreground text-xs-plus truncate block font-mono">
          {tag.slug}
        </span>
      </TableCell>
      <TableCell className="hidden md:table-cell max-w-[250px]">
        {tag.description ? (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="text-sm text-muted-foreground truncate block cursor-help">
                  {tag.description}
                </span>
              </TooltipTrigger>
              <TooltipContent className="max-w-md">
                <p className="text-sm">{tag.description}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ) : (
          <span className="text-sm text-muted-foreground/50 italic">No description</span>
        )}
      </TableCell>
      <TableCell>
        <span className="tabular-nums text-muted-foreground">
          {tag.usage_count}
        </span>
      </TableCell>
      <TableCell>
        <span className="text-muted-foreground text-sm">
          {formatDate(tag.created_at)}
        </span>
      </TableCell>
      <TableCell>
        <div className="flex items-center justify-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(tag);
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
              onDelete(tag);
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
