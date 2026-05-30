"use client";

import React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableRow, TableCell } from "@/components/ui/table";
import { Pencil, Trash2 } from "lucide-react";
import type { Deal } from "@/types/deal";

interface DealRowPresenterProps {
  deal: Deal;
  isSelected: boolean;
  onSelect: (id: string, checked: boolean) => void;
  onEdit: (deal: Deal) => void;
  onDelete: (id: string) => void;
}

const formatINR = (value: number) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value) + " INR";
};

export function DealRowPresenter({
  deal,
  isSelected,
  onSelect,
  onEdit,
  onDelete,
}: DealRowPresenterProps) {
  return (
    <TableRow className="cursor-pointer">
      <TableCell onClick={(e) => e.stopPropagation()} className="text-center">
        <Checkbox
          checked={isSelected}
          onCheckedChange={(checked) => onSelect(deal.id, !!checked)}
          aria-label={`Select ${deal.title}`}
          className="cursor-pointer"
        />
      </TableCell>
      <TableCell className="font-medium">
        <button
          onClick={() => onEdit(deal)}
          className="text-blue-600 font-semibold hover:underline text-left cursor-pointer transition-all duration-150"
        >
          {deal.title}
        </button>
      </TableCell>
      <TableCell className="text-muted-foreground font-medium">
        {formatINR(deal.amount)}
      </TableCell>
      <TableCell className="text-muted-foreground">{deal.contact}</TableCell>
      <TableCell className="text-muted-foreground">{deal.activity}</TableCell>
      <TableCell>
        <Badge
          variant={
            deal.stage === "Negotiation"
              ? "purple"
              : deal.stage === "Proposal"
              ? "amber"
              : deal.stage === "Contacted"
              ? "blue"
              : deal.stage === "Won"
              ? "green"
              : deal.stage === "Lost"
              ? "red"
              : "gray"
          }
        >
          {deal.stage}
        </Badge>
      </TableCell>
      <TableCell>
        <Badge variant="prospect">{deal.status}</Badge>
      </TableCell>
      <TableCell className="text-muted-foreground">{deal.lastUpdated}</TableCell>
      <TableCell onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onEdit(deal)}
            title="Edit Deal"
            className="cursor-pointer"
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onDelete(deal.id)}
            title="Delete Deal"
            className="text-destructive hover:text-destructive cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}