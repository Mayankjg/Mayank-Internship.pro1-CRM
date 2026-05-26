"use client";

import { TableCell, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import type { Lead } from "@/types/lead";

export interface LeadRowPresenterProps {
  lead: Lead;
  isChecked: boolean;
  onCheckboxChange: (id: number, checked: boolean) => void;
  onEditClick?: (lead: Lead) => void;
  onDeleteClick?: (lead: Lead) => void;
  onRowClick?: (lead: Lead) => void;
}

const getStatusColor = (status: string) => {
  const colors = {
    new: "bg-blue-100 text-blue-700",
    contacted: "bg-yellow-100 text-yellow-700",
    qualified: "bg-green-100 text-green-700",
    converted: "bg-purple-100 text-purple-700",
    lost: "bg-red-100 text-red-700",
  };
  return colors[status as keyof typeof colors] || "bg-gray-100 text-gray-700";
};

export function LeadRowPresenter({
  lead,
  isChecked,
  onCheckboxChange,
  onEditClick,
  onDeleteClick,
  onRowClick,
}: LeadRowPresenterProps) {
  const fullName = lead.name || "—";
  const email = lead.email || "—";
  const phone = lead.phone || "—";
  const company = lead.company || "—";
  const status = lead.status || "new";
  const statusDisplay = status.toUpperCase();

  return (
    <TableRow onClick={() => onRowClick?.(lead)} className="cursor-pointer">
      <TableCell onClick={(e) => e.stopPropagation()}>
        <Checkbox
          checked={isChecked || false}
          onCheckedChange={(checked) => onCheckboxChange(lead.id, !!checked)}
          aria-label={`Select ${fullName}`}
        />
      </TableCell>

      <TableCell className="font-medium">{fullName}</TableCell>

      <TableCell>{email}</TableCell>

      <TableCell className="table-cell-number">{phone}</TableCell>

      <TableCell>{company}</TableCell>

      <TableCell>
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium inline-flex items-center ${getStatusColor(
            status
          )}`}
        >
          {statusDisplay}
        </span>
      </TableCell>

      <TableCell onClick={(e) => e.stopPropagation()}>
        <div className="flex gap-2">
          {onEditClick && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEditClick(lead)}
              className="h-8 w-8 p-0"
              aria-label={`Edit ${fullName}`}
            >
              <Pencil className="h-4 w-4" />
            </Button>
          )}
          {onDeleteClick && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDeleteClick(lead)}
              className="h-8 w-8 p-0 border-2 border-[#F60500]"
              aria-label={`Delete ${fullName}`}
            >
              <Trash2 className="h-4 w-4 text-[#F60500]" />
            </Button>
          )}
        </div>
      </TableCell>
    </TableRow>
  );
}
