"use client";

import { formatAppDateTime } from "@/lib/utils/date-time";
import React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableRow, TableCell } from "@/components/ui/table";
import { Pencil, Trash2 } from "lucide-react";
import {
  LeadAssignDropdownPresenter,
  type TeamMember,
} from "@/components/leads/presenters/lead-assign-dropdown.presenter";
import type { UIDeal } from "@/types";
import { DEAL_STAGE } from "@/types";

interface DealRowPresenterProps {
  deal: UIDeal;
  index: number;
  isSelected: boolean;
  showSelection?: boolean;
  onSelect: (id: string, checked: boolean) => void;
  onEdit?: (deal: UIDeal) => void;
  onDelete?: (id: string) => void;
  onRowClick?: (deal: UIDeal) => void;
  onAssignDeal?: (dealId: string, memberId: string | null) => void;
  teamMembers?: TeamMember[];
  isAssigning?: boolean;
}

const formatCurrency = (value: number, currency: string) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value) + ` ${currency}`;

const stageBadgeVariant = (stage: UIDeal["stage"]) => {
  switch (stage) {
    case DEAL_STAGE.NEGOTIATION: return "purple";
    case DEAL_STAGE.PROPOSAL:    return "amber";
    case DEAL_STAGE.NEW:         return "blue";
    case DEAL_STAGE.WON:         return "green";
    case DEAL_STAGE.LOST:        return "red";
    default:                     return "gray";
  }
};

const assignedColors = [
  "bg-[#4ade80]",
  "bg-[#60a5fa]",
  "bg-[#a78bfa]",
  "bg-[#fb923c]",
  "bg-[#f472b6]",
  "bg-[#22d3ee]",
];

export function DealRowPresenter({
  deal,
  index,
  isSelected,
  showSelection = true,
  onSelect,
  onEdit,
  onDelete,
  onRowClick,
  onAssignDeal,
  teamMembers = [],
  isAssigning = false,
}: DealRowPresenterProps) {
  const assignedTo = deal.assigned_to_name || "Unassigned";
  const assignedInitials = deal.assigned_to_name
    ? deal.assigned_to_name
        .split(" ")
        .map((name) => name[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "-";
  const showActions = Boolean(onEdit || onDelete);
  const { date: updatedDate, time: updatedTime } = formatAppDateTime(deal.updated_at);

  return (
    <TableRow onClick={() => onRowClick?.(deal)} className="cursor-pointer">
      {showSelection && (
        <TableCell onClick={(e) => e.stopPropagation()} className="text-center">
          <Checkbox
            checked={isSelected}
            onCheckedChange={(checked) => onSelect(deal.id, !!checked)}
            aria-label={`Select ${deal.title}`}
            className="cursor-pointer"
          />
        </TableCell>
      )}
      <TableCell className="text-center">{deal.title}</TableCell>
      <TableCell className="text-center">{formatCurrency(deal.value, deal.currency)}</TableCell>
      <TableCell className="text-center">{deal.contact_name ?? "-"}</TableCell>
      <TableCell className="text-center">
        <Badge variant={stageBadgeVariant(deal.stage)}>
          {deal.stage.charAt(0).toUpperCase() + deal.stage.slice(1)}
        </Badge>
      </TableCell>
      <TableCell className="text-center">
        <p className="text-sm text-foreground">{updatedDate}</p>
        {updatedTime && <p className="text-xs text-muted-foreground mt-px">{updatedTime}</p>}
      </TableCell>
      <TableCell onClick={(e) => e.stopPropagation()} className="text-center">
        {onAssignDeal ? (
          <LeadAssignDropdownPresenter
            currentAssignee={deal.assigned_to}
            currentAssigneeName={deal.assigned_to_name}
            teamMembers={teamMembers}
            avatarColor={assignedColors[index % assignedColors.length]}
            initials={assignedInitials}
            isLoading={isAssigning}
            onAssign={(memberId) => onAssignDeal(deal.id, memberId)}
          />
        ) : (
          <span className="text-sm text-slate-700">{assignedTo}</span>
        )}
      </TableCell>
      {showActions && (
        <TableCell onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-center gap-1">
            {onEdit && (
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => onEdit(deal)}
                title="Edit Deal"
                className="cursor-pointer"
              >
                <Pencil className="h-4 w-4" />
              </Button>
            )}
            {onDelete && (
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => onDelete(deal.id)}
                title="Delete Deal"
                className="text-destructive hover:text-destructive cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </TableCell>
      )}
    </TableRow>
  );
}
