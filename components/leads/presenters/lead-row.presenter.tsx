"use client";

import { Phone, MessageCircle, Mail } from "lucide-react";
import { TableCell, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { UILeadListItem } from "@/types";
import { LeadAssignDropdownPresenter, type TeamMember } from "./lead-assign-dropdown.presenter";

export interface LeadRowPresenterProps {
  lead:             UILeadListItem;
  index:            number;
  isChecked:        boolean;
  onCheckboxChange: (id: string, checked: boolean) => void;
  onEditClick?:     (lead: UILeadListItem) => void;
  onDeleteClick?:   (lead: UILeadListItem) => void;
  onRowClick?:      (lead: UILeadListItem) => void;
  onAssignLead?:    (leadId: string, memberId: string | null) => void;
  teamMembers?:     TeamMember[];
  isAssigning?:     boolean;
}

const avatarColors = [
  "bg-[#4ade80]",  // Soft teal/green
  "bg-[#60a5fa]",  // Soft blue
  "bg-[#a78bfa]",  // Soft purple
  "bg-[#fb923c]",  // Soft orange
  "bg-[#f472b6]",  // Soft pink
  "bg-[#22d3ee]",  // Soft cyan
];

const assignedColors = [
  "bg-[#f87171]",  // Softer red
  "bg-[#60a5fa]",  // Softer blue
  "bg-[#a78bfa]",  // Softer purple
  "bg-[#4ade80]",  // Softer green
  "bg-[#fb923c]",  // Softer orange
  "bg-[#64748b]",  // Softer gray
];

type BadgeVariant = "blue" | "green" | "purple" | "pink" | "orange" | "gray" | "yellow" | "red" | "amber" | "cyan" | "emerald";

const SOURCE_COLORS: BadgeVariant[] = ["blue", "green", "purple", "pink", "orange", "amber", "cyan", "emerald", "yellow"];
function getSourceColor(source: string): BadgeVariant {
  const hash = source.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return SOURCE_COLORS[hash % SOURCE_COLORS.length];
}

export function LeadRowPresenter({
  lead,
  index,
  isChecked,
  onCheckboxChange,
  onRowClick,
  onAssignLead,
  teamMembers  = [],
  isAssigning  = false,
}: LeadRowPresenterProps) {
  const name     = lead.contact_name || "Unknown";
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "?";
  const business = lead.contact_company || "—";

  // Lead fields
  const source        = lead.source || "Unknown";
  const sourceVariant = getSourceColor(source);

  const stage        = lead.status || "new";
  const stageVariant = (
    stage === "new"         ? "green"  :
    stage === "contacted"   ? "blue"   :
    stage === "qualified"   ? "purple" :
    stage === "unqualified" ? "gray"   :
    stage === "converted"   ? "green"  :
    stage === "lost"        ? "red"    :
    "gray"
  ) as BadgeVariant;

  // Priority based on score
  const score           = lead.score || 0;
  const priority        = score >= 80 ? "Hot" : score >= 50 ? "Warm" : "Cold";
  const priorityVariant = (
    priority === "Hot"  ? "red"    :
    priority === "Warm" ? "yellow" :
    "blue"
  ) as BadgeVariant;

  // Product display — UILeadListProduct shape (lighter — from list response)
  const firstProduct        = lead.products?.[0];
  const product             = firstProduct?.product_name || "—";
  const hasMultipleProducts = (lead.products?.length || 0) > 1;
  const productType         = firstProduct
    ? `${firstProduct.quantity}x @ ${firstProduct.product_currency} ${
        firstProduct.unit_price ?? firstProduct.catalogue_price
      }`
    : "—";    // unit_price is override (nullable); fall back to catalogue_price

  const assignedTo       = lead.assigned_to_name || "Unassigned";
  const assignedInitials = lead.assigned_to_name
    ? lead.assigned_to_name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "—";

  return (
    <TableRow
      onClick={() => onRowClick?.(lead)}
      className="cursor-pointer"
    >
      {/* Checkbox */}
      <TableCell onClick={(e) => e.stopPropagation()} className="text-center w-[50px]">
        <Checkbox
          checked={isChecked || false}
          onCheckedChange={(checked) => onCheckboxChange(lead.id, !!checked)}
          aria-label={`Select ${lead.contact_name || "lead"}`}
        />
      </TableCell>

      {/* Lead */}
      <TableCell className="w-[300px] max-w-[300px]">
        <div className="flex items-center gap-3 overflow-hidden">
          <div
            className={cn(
              "w-9 h-9 min-w-9 min-h-9 rounded-full text-white flex items-center justify-center text-sm font-bold leading-none shrink-0 overflow-hidden",
              avatarColors[index % avatarColors.length]
            )}
          >
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground truncate">{name}</p>
            <p className="text-sm text-muted-foreground truncate">{business}</p>
            <p className="text-xs text-muted-foreground truncate">{lead.contact_email || "—"}</p>
          </div>
        </div>
      </TableCell>

      {/* Source */}
      <TableCell className="text-center w-[120px]">
        <Badge variant={sourceVariant}>{source}</Badge>
      </TableCell>

      {/* Stage */}
      <TableCell className="text-center w-[120px]">
        <Badge variant={stageVariant}>
          {stage.charAt(0).toUpperCase() + stage.slice(1)}
        </Badge>
      </TableCell>

      {/* Priority */}
      <TableCell className="text-center w-[100px]">
        <Badge variant={priorityVariant}>{priority}</Badge>
      </TableCell>

      {/* Product */}
      <TableCell className="text-center w-[180px]">
        <div className="text-sm font-semibold text-foreground truncate">
          {product}
          {hasMultipleProducts && (
            <span className="ml-1 text-xs text-muted-foreground">
              +{lead.products.length - 1} more
            </span>
          )}
        </div>
        <div className="text-xs text-muted-foreground mt-px truncate">{productType}</div>
      </TableCell>

      {/* Assigned */}
      <TableCell onClick={(e) => e.stopPropagation()} className="text-center w-[150px]">
        <LeadAssignDropdownPresenter
          currentAssignee={lead.assigned_to}
          currentAssigneeName={assignedTo}
          teamMembers={teamMembers}
          onAssign={(memberId) => onAssignLead?.(lead.id, memberId)}
          isLoading={isAssigning}
          avatarColor={assignedColors[index % assignedColors.length]}
          initials={assignedInitials}
        />
      </TableCell>

      {/* Actions */}
      <TableCell onClick={(e) => e.stopPropagation()} className="text-center w-[120px]">
        <div className="flex gap-2 justify-center">
          <button className="action-btn text-success">
            <Phone size={16} />
          </button>
          <button className="action-btn text-whatsapp">
            <MessageCircle size={16} />
          </button>
          <button className="action-btn text-label">
            <Mail size={16} />
          </button>
        </div>
      </TableCell>
    </TableRow>
  );
}