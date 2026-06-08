"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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

  // Convert hex color to light background and dark text (like source badges)
  const getTagStyles = (color: string | null) => {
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

  const tagStyles = getTagStyles(tag.color);

  return (
    <TableRow className="cursor-pointer">
      <TableCell className="text-center">
        <Badge style={tagStyles}>
          {tag.name}
        </Badge>
      </TableCell>
      <TableCell className="hidden sm:table-cell text-center max-w-[200px]">
        <span className="truncate block font-mono">
          {tag.slug}
        </span>
      </TableCell>
      <TableCell className="hidden md:table-cell text-center max-w-[250px]">
        {tag.description ? (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="truncate block cursor-help">
                  {tag.description}
                </span>
              </TooltipTrigger>
              <TooltipContent className="max-w-md">
                <p>{tag.description}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ) : (
          <span className="text-muted-foreground/50 italic">No description</span>
        )}
      </TableCell>
      <TableCell className="text-center">
        <span>
          {tag.usage_count}
        </span>
      </TableCell>
      <TableCell className="text-center">
        <span>
          {formatDate(tag.created_at)}
        </span>
      </TableCell>
      <TableCell className="text-center">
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
