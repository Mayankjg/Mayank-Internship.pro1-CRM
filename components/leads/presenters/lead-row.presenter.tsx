"use client";

import { useState } from "react";
import { Phone, MessageCircle, Mail, Ban, RotateCcw, Trash2 } from "lucide-react";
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
  isVoided?:        boolean;
  onCheckboxChange: (id: string, checked: boolean) => void;
  onEditClick?:     (lead: UILeadListItem) => void;
  onDeleteClick?:   (lead: UILeadListItem) => void;
  onRowClick?:      (lead: UILeadListItem) => void;
  onAssignLead?:    (leadId: string, memberId: string | null) => void;
  onVoidLead?:      (leadId: string) => void;
  onRestoreLead?:   (leadId: string) => void;
  onDeleteForever?: (leadId: string) => void;
  isVoiding?:       boolean;
  isRestoring?:     boolean;
  isDeleting?:      boolean;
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
  isVoided      = false,
  onCheckboxChange,
  onRowClick,
  onAssignLead,
  onVoidLead,
  onRestoreLead,
  onDeleteForever,
  isVoiding    = false,
  isRestoring  = false,
  isDeleting   = false,
  teamMembers  = [],
  isAssigning  = false,
}: LeadRowPresenterProps) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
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

  // Created At
  const createdAtDate = lead.created_at
    ? new Date(lead.created_at).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";
  const createdAtTime = lead.created_at
    ? new Date(lead.created_at).toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <TableRow
      onClick={() => !isVoided && onRowClick?.(lead)}
      className={cn(
        isVoided ? "opacity-60 bg-gray-50" : "cursor-pointer"
      )}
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
          <div className="min-w-0 flex-1 ">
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

      {/* Created At */}
      <TableCell className="w-[130px]">
        <p className="text-sm text-foreground">{createdAtDate}</p>
        {createdAtTime && (
          <p className="text-xs text-muted-foreground mt-px">{createdAtTime}</p>
        )}
      </TableCell>

      {/* Actions */}
      <TableCell onClick={(e) => e.stopPropagation()} className="text-center w-[120px]">
        {isVoided ? (
          /* ── Voided mode: Restore + Delete Forever ── */
          <div className="flex gap-2 justify-center items-center">
            {/* Restore */}
            <button
              title="Restore Lead"
              disabled={isRestoring}
              onClick={() => onRestoreLead?.(lead.id)}
              className="flex items-center gap-1 text-xs px-2 py-1 rounded bg-emerald-50 text-emerald-600 border border-emerald-200 hover:bg-emerald-100 transition-colors disabled:opacity-60"
            >
              <RotateCcw size={13} />
              <span>{isRestoring ? "..." : "Restore"}</span>
            </button>

            {/* Delete Forever with confirm */}
            <div className="relative">
              {showDeleteConfirm && (
                <div className="absolute right-0 top-8 z-50 bg-white border border-red-200 rounded-lg shadow-lg p-3 w-[165px] text-left">
                  <p className="text-xs font-semibold text-gray-700 mb-1">Delete permanently?</p>
                  <p className="text-[11px] text-gray-400 mb-2">This cannot be undone.</p>
                  <div className="flex gap-2">
                    <button
                      disabled={isDeleting}
                      onClick={() => { onDeleteForever?.(lead.id); setShowDeleteConfirm(false); }}
                      className="flex-1 text-xs bg-red-500 hover:bg-red-600 text-white rounded px-2 py-1 transition-colors disabled:opacity-60"
                    >
                      {isDeleting ? "..." : "Delete"}
                    </button>
                    <button
                      onClick={() => setShowDeleteConfirm(false)}
                      className="flex-1 text-xs border border-gray-300 hover:bg-gray-50 rounded px-2 py-1 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
              <button
                title="Delete Forever"
                onClick={() => setShowDeleteConfirm((v) => !v)}
                className="flex items-center gap-1 text-xs px-2 py-1 rounded bg-red-50 text-red-500 border border-red-200 hover:bg-red-100 transition-colors"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ) : (
          /* ── Normal mode: Phone / Message / Mail / Void ── */
          <div className="flex gap-2 justify-center items-center">
            <button className="action-btn text-success">
              <Phone size={16} />
            </button>
            <button className="action-btn text-whatsapp">
              <MessageCircle size={16} />
            </button>
            <button className="action-btn text-label">
              <Mail size={16} />
            </button>

            {/* Void button — direct action, no confirm */}
            <button
              title="Mark as Void"
              disabled={isVoiding}
              onClick={() => onVoidLead?.(lead.id)}
              className="action-btn text-red-400 hover:text-red-600 disabled:opacity-50"
            >
              <Ban size={16} />
            </button>
          </div>
        )}
      </TableCell>
    </TableRow>
  );
}