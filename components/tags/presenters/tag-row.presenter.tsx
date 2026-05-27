"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TableCell, TableRow } from "@/components/ui/table";
import type { Tag } from "@/types/tag";

interface TagRowPresenterProps {
  tag: Tag;
  onEdit: (tag: Tag) => void;
  onDelete: (tag: Tag) => void;
}

export function TagRowPresenter({
  tag,
  onEdit,
  onDelete,
}: TagRowPresenterProps) {
  const getRiskBadgeVariant = (
    riskLevel?: "low" | "medium" | "high"
  ): "green" | "yellow" | "red" | "gray" => {
    switch (riskLevel) {
      case "high":
        return "red";
      case "medium":
        return "yellow";
      case "low":
        return "green";
      default:
        return "gray";
    }
  };

  return (
    <TableRow className="cursor-pointer">
      <TableCell className="text-left">
        <div className="flex items-center gap-3">
          <div
            className="h-7 w-7 shrink-0 rounded-full border shadow-sm"
            style={{ backgroundColor: tag.color }}
          />
          <span
            className="inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-medium text-white shadow-sm"
            style={{ backgroundColor: tag.color }}
          >
            {tag.name}
          </span>
        </div>
      </TableCell>
      <TableCell className="hidden sm:table-cell max-w-[200px]">
        <span className="text-muted-foreground text-xs-plus truncate block">
          {tag.description || "—"}
        </span>
      </TableCell>
      <TableCell className="hidden sm:table-cell">
        <Badge variant={getRiskBadgeVariant(tag.riskLevel)}>
          {tag.riskLevel || "N/A"}
        </Badge>
      </TableCell>
      <TableCell className="hidden sm:table-cell">
        <Badge variant={tag.isWebhookTrigger ? "blue" : "outline"}>
          {tag.isWebhookTrigger ? "Enabled" : "Off"}
        </Badge>
      </TableCell>
      <TableCell>
        <span className="tabular-nums text-muted-foreground">
          {tag.usageCount}
        </span>
      </TableCell>
      <TableCell>
        <Badge variant={tag.isActive ? "active" : "inactive"}>
          {tag.isActive ? "Active" : "Inactive"}
        </Badge>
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
