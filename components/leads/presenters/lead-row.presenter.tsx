"use client";

import { Phone, MessageCircle, Mail, Monitor, CreditCard } from "lucide-react";
import { TableCell, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { UILeadWithProducts } from "@/types";
import { LeadAssignDropdownPresenter, type TeamMember } from "./lead-assign-dropdown.presenter";

export interface LeadRowPresenterProps {
  lead: UILeadWithProducts;
  index: number;
  isChecked: boolean;
  onCheckboxChange: (id: string, checked: boolean) => void;
  onEditClick?: (lead: UILeadWithProducts) => void;
  onDeleteClick?: (lead: UILeadWithProducts) => void;
  onRowClick?: (lead: UILeadWithProducts) => void;
  onAssignLead?: (leadId: string, memberId: string | null) => void;
  teamMembers?: TeamMember[];
  isAssigning?: boolean;
}

const avatarColors = [
  "bg-[#00b87a]",
  "bg-[#0077e6]",
  "bg-[#7c52d9]",
  "bg-[#e8600a]",
  "bg-[#e02d4f]",
  "bg-[#0ea5e9]",
];

const assignedColors = [
  "bg-[#e74c3c]",
  "bg-[#0077e6]",
  "bg-[#7c52d9]",
  "bg-[#00b87a]",
  "bg-[#e8600a]",
  "bg-[#111827]",
];

type BadgeVariant = "blue" | "green" | "purple" | "pink" | "orange" | "gray" | "yellow" | "red";

export function LeadRowPresenter({
  lead,
  index,
  isChecked,
  onCheckboxChange,
  onRowClick,
  onAssignLead,
  teamMembers = [],
  isAssigning = false,
}: LeadRowPresenterProps) {
  // Map UILead fields to display format
  const name = lead.contact_name || "Unknown";
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "?";
  const business = lead.contact_company || "—";
  const phone = "—"; // Not available in UILead
  
  // Lead fields
  const source = lead.source || "Unknown";
  const sourceVariant = "blue" as BadgeVariant;
  
  const stage = lead.status || "new";
  const stageVariant = (
    stage === "new" ? "green" :
    stage === "contacted" ? "blue" :
    stage === "qualified" ? "purple" :
    stage === "unqualified" ? "gray" :
    stage === "converted" ? "green" :
    stage === "lost" ? "red" :
    "gray"
  ) as BadgeVariant;
  
  // Priority based on score
  const score = lead.score || 0;
  const priority = score >= 80 ? "Hot" : score >= 50 ? "Warm" : "Cold";
  const priorityVariant = (
    priority === "Hot" ? "red" :
    priority === "Warm" ? "yellow" :
    "blue"
  ) as BadgeVariant;
  
  // These fields are not in UILead - show placeholders
  // const action = "First Call";
  // const actionDesc = "Intro & requirements";
  // const followUpDate = "—";
  // const followUpTime = "—";
  
  // Product display - show first product if available
  const firstProduct = lead.products?.[0];
  const product = firstProduct?.product_name || "—";
  const productType = firstProduct 
    ? `${firstProduct.quantity}x @ ${firstProduct.currency} ${firstProduct.unit_price || firstProduct.catalogue_price}`
    : "—";
  const hasMultipleProducts = (lead.products?.length || 0) > 1;
  
  const assignedTo = lead.assigned_to_name || "Unassigned";
  const assignedInitials = lead.assigned_to_name 
    ? lead.assigned_to_name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "—";
  
  // TODO: Uncomment when backend provides last activity data
  // const lastActivity = "—";
  // const activityNote = lead.notes || "—";

  // Get action icon based on action type
  /* TODO: Uncomment when needed
  const getActionIcon = () => {
    if (action.includes("Call") || action.includes("Follow Up")) {
      return <Phone size={14} className="text-success shrink-0" />;
    }
    if (action.includes("WhatsApp")) {
      return <MessageCircle size={14} className="text-whatsapp shrink-0" />;
    }
    if (action.includes("Demo")) {
      return <Monitor size={14} className="text-[#0077e6] shrink-0" />;
    }
    if (action.includes("Payment")) {
      return <CreditCard size={14} className="text-[#7c52d9] shrink-0" />;
    }
    return <Phone size={14} className="text-success shrink-0" />;
  };
  */

  return (
    <TableRow
      onClick={() => onRowClick?.(lead)}
      className="cursor-pointer"
    >
      {/* Checkbox */}
      <TableCell onClick={(e) => e.stopPropagation()} className="text-center">
        <Checkbox
          checked={isChecked || false}
          onCheckedChange={(checked) => onCheckboxChange(lead.id, !!checked)}
          aria-label={`Select ${lead.contact_name || 'lead'}`}
        />
      </TableCell>

      {/* Lead */}
      <TableCell>
        <div className="flex items-center gap-3 min-w-64">
          <div
            className={cn(
              "w-9 h-9 min-w-9 min-h-9 rounded-full text-white flex items-center justify-center text-sm font-bold leading-none shrink-0 overflow-hidden",
              avatarColors[index % avatarColors.length]
            )}
          >
            {initials}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm text-foreground truncate">
              {name}
            </p>
            <p className="text-xs-plus text-muted-foreground truncate">
              {business}
            </p>
            <p className="text-xs text-muted-foreground/70">
              {lead.contact_email || phone}
            </p>
          </div>
        </div>
      </TableCell>

      {/* Source */}
      <TableCell>
        <Badge variant={sourceVariant}>{source}</Badge>
      </TableCell>

      {/* Stage */}
      <TableCell>
        <Badge variant={stageVariant}>{stage.charAt(0).toUpperCase() + stage.slice(1)}</Badge>
      </TableCell>

      {/* Priority */}
      <TableCell>
        <Badge variant={priorityVariant}>{priority}</Badge>
      </TableCell>

      {/* Action */}
      {/* TODO: Uncomment when needed
      <TableCell>
        <div className="flex items-center gap-1.5 text-xs-plus font-semibold text-foreground">
          {getActionIcon()}
          <span>{action}</span>
        </div>
        <div className="text-xs text-muted-foreground mt-0.5">
          {actionDesc}
        </div>
      </TableCell>
      */}

      {/* Follow Up */}
      {/* TODO: Uncomment when needed
      <TableCell>
        <div className="text-success font-semibold text-xs-plus">
          {followUpDate}
        </div>
        <div className="text-success text-xs mt-px">
          {followUpTime}
        </div>
      </TableCell>
      */}

      {/* Product */}
      <TableCell>
        <div className="font-semibold text-xs-plus text-foreground">
          {product}
          {hasMultipleProducts && (
            <span className="ml-1 text-xs text-muted-foreground">
              +{lead.products.length - 1} more
            </span>
          )}
        </div>
        <div className="text-xs text-muted-foreground mt-px">
          {productType}
        </div>
      </TableCell>

      {/* Assigned */}
      <TableCell onClick={(e) => e.stopPropagation()}>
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

      {/* Activity */}
      {/* TODO: Uncomment when backend provides last activity data
      <TableCell>
        <div className="font-semibold text-xs-plus text-foreground">
          {lastActivity}
        </div>
        <div className="text-xs text-muted-foreground mt-px">
          {activityNote}
        </div>
      </TableCell>
      */}

      {/* Actions */}
      <TableCell onClick={(e) => e.stopPropagation()}>
        <div className="flex gap-2">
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
