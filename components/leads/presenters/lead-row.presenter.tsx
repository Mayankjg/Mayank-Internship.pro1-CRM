"use client";

import { Phone, MessageCircle, Mail, Eye, Monitor, CreditCard } from "lucide-react";
import { TableCell, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import type { Lead } from "@/types/lead";

export interface LeadRowPresenterProps {
  lead: Lead;
  index: number;
  isChecked: boolean;
  onCheckboxChange: (id: number, checked: boolean) => void;
  onEditClick?: (lead: Lead) => void;
  onDeleteClick?: (lead: Lead) => void;
  onRowClick?: (lead: Lead) => void;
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

const badgeVariants: Record<BadgeVariant, string> = {
  blue: "bg-blue-100 text-blue-700 border border-blue-200",
  green: "bg-green-100 text-green-700 border border-green-200",
  purple: "bg-purple-100 text-purple-700 border border-purple-200",
  pink: "bg-pink-100 text-pink-700 border border-pink-200",
  orange: "bg-orange-100 text-orange-700 border border-orange-200",
  gray: "bg-gray-100 text-gray-600 border border-gray-200",
  yellow: "bg-yellow-100 text-yellow-700 border border-yellow-200",
  red: "bg-red-100 text-red-700 border border-red-200",
};

function Badge({ children, variant = "gray" }: { children: React.ReactNode; variant?: BadgeVariant }) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap",
        badgeVariants[variant] || badgeVariants.gray
      )}
    >
      {children}
    </span>
  );
}

export function LeadRowPresenter({
  lead,
  index,
  isChecked,
  onCheckboxChange,
  onRowClick,
}: LeadRowPresenterProps) {
  // Generate initials from name
  const initials = lead.initials || lead.name?.charAt(0).toUpperCase() || "?";
  const business = lead.business || lead.company || "—";
  const phone = lead.phone || "—";

  // Default values for extended fields
  const source = lead.source || "Website";
  const sourceVariant = (lead.sourceVariant || "blue") as BadgeVariant;
  const stage = lead.stage || lead.status || "New";
  const stageVariant = (lead.stageVariant || "green") as BadgeVariant;
  const priority = lead.priority || "Warm";
  const priorityVariant = (lead.priorityVariant || "yellow") as BadgeVariant;
  const action = lead.action || "First Call";
  const actionDesc = lead.actionDesc || "Intro & requirements";
  const followUpDate = lead.followUpDate || "Today";
  const followUpTime = lead.followUpTime || "4:00 PM";
  const product = lead.product || "POS";
  const productType = lead.productType || "Restaurant";
  const assignedTo = lead.assignedTo || "Unassigned";
  const assignedInitials = lead.assignedInitials || assignedTo.split(" ").map(n => n[0]).join("").slice(0, 2);
  const lastActivity = lead.lastActivity || "—";
  const activityNote = lead.activityNote || "—";

  // Get action icon based on action type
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
          aria-label={`Select ${lead.name}`}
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
              {lead.name}
            </p>
            <p className="text-xs-plus text-muted-foreground truncate">
              {business}
            </p>
            <p className="text-xs text-muted-foreground/70">
              {phone}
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
        <Badge variant={stageVariant}>{stage}</Badge>
      </TableCell>

      {/* Priority */}
      <TableCell>
        <Badge variant={priorityVariant}>{priority}</Badge>
      </TableCell>

      {/* Action */}
      <TableCell>
        <div className="flex items-center gap-1.5 text-xs-plus font-semibold text-foreground">
          {getActionIcon()}
          <span>{action}</span>
        </div>
        <div className="text-xs text-muted-foreground mt-0.5">
          {actionDesc}
        </div>
      </TableCell>

      {/* Follow Up */}
      <TableCell>
        <div className="text-success font-semibold text-xs-plus">
          {followUpDate}
        </div>
        <div className="text-success text-xs mt-px">
          {followUpTime}
        </div>
      </TableCell>

      {/* Product */}
      <TableCell>
        <div className="font-semibold text-xs-plus text-foreground">
          {product}
        </div>
        <div className="text-xs text-muted-foreground mt-px">
          {productType}
        </div>
      </TableCell>

      {/* Assigned */}
      <TableCell>
        <div className="flex items-center gap-2">
          <div
            className={cn(
              "w-7 h-7 min-w-7 min-h-7 rounded-full text-white text-xs-minus font-bold flex items-center justify-center leading-none shrink-0 overflow-hidden",
              assignedColors[index % assignedColors.length]
            )}
          >
            {assignedInitials}
          </div>
          <span className="text-xs-plus font-medium text-foreground">
            {assignedTo}
          </span>
        </div>
      </TableCell>

      {/* Activity */}
      <TableCell>
        <div className="font-semibold text-xs-plus text-foreground">
          {lastActivity}
        </div>
        <div className="text-xs text-muted-foreground mt-px">
          {activityNote}
        </div>
      </TableCell>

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
          <button className="action-btn text-label">
            <Eye size={16} />
          </button>
        </div>
      </TableCell>
    </TableRow>
  );
}
