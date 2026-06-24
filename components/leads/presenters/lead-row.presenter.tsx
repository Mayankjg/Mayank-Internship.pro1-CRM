"use client";

import { useState } from "react";
import { /* Phone, MessageCircle, Mail, */ ArrowRightLeft, Ban, RotateCcw, Trash2 /* , MoreVertical */ } from "lucide-react";
import { TableCell, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { UILeadListItem } from "@/types";
import { LeadAssignDropdownPresenter, type TeamMember } from "./lead-assign-dropdown.presenter";
import { VoidLeadDialogPresenter } from "./void-lead-dialog.presenter";
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuSeparator,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";


export interface LeadRowPresenterProps {
  lead:             UILeadListItem;
  index:            number;
  isChecked:        boolean;
  showSelection?:    boolean;
  isVoided?:        boolean;  // kept for external override (e.g. voided tab forces dim), but per-row state takes precedence
  onCheckboxChange: (id: string, checked: boolean) => void;
  onEditClick?:     (lead: UILeadListItem) => void;
  onDeleteClick?:   (lead: UILeadListItem) => void;
  onRowClick?:      (lead: UILeadListItem, event: React.MouseEvent) => void;
  onAssignLead?:    (leadId: string, memberId: string | null) => void;
  onTransferLead?:  (lead: UILeadListItem) => void;
  onVoidLead?:      (leadId: string, reason?: string) => Promise<void>;
  onRestoreLead?:   (leadId: string) => Promise<void>;
  onDeleteForever?: (leadId: string) => Promise<void>;
  isVoiding?:       boolean;  // unused — kept for API compat; per-row state used instead
  isRestoring?:     boolean;  // unused — kept for API compat; per-row state used instead
  isDeleting?:      boolean;  // unused — kept for API compat; per-row state used instead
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
  showSelection = true,
  isVoided      = false,
  onCheckboxChange,
  onRowClick,
  onAssignLead,
  onTransferLead,
  onVoidLead,
  onRestoreLead,
  onDeleteForever,
  teamMembers  = [],
  isAssigning  = false,
}: LeadRowPresenterProps) {
  // Per-row pending states — prevents "Voiding..." showing on every row simultaneously
  const [isVoiding,    setIsVoiding]    = useState(false);
  const [isRestoring,  setIsRestoring]  = useState(false);
  const [isDeleting,   setIsDeleting]   = useState(false);
  const [isVoidDialogOpen, setIsVoidDialogOpen] = useState(false);

  // Per-row voided check — uses the actual lead data, not the tab-level flag.
  // isVoided prop (tab-level) is still respected for visual dimming when on the Void tab.
  const isLeadVoided = !!lead.voided_at;

  const handleVoidClick = () => {
    setIsVoidDialogOpen(true);
  };

  const handleVoidConfirm = async (reason: string) => {
    if (!onVoidLead) return;
    setIsVoiding(true);
    try {
      await onVoidLead(lead.id, reason);
      setIsVoidDialogOpen(false);
    } finally {
      setIsVoiding(false);
    }
  };

  const handleRestore = async () => {
    if (!onRestoreLead) return;
    setIsRestoring(true);
    try {
      await onRestoreLead(lead.id);
    } finally {
      setIsRestoring(false);
    }
  };

  const handleDeleteForever = async () => {
    if (!onDeleteForever) return;
    setIsDeleting(true);
    try {
      await onDeleteForever(lead.id);
    } finally {
      setIsDeleting(false);
    }
  };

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

  const stage        = lead.stage || "new";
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
    <>
      <TableRow
        onClick={(e) => !isLeadVoided && !isVoided && onRowClick?.(lead, e)}
        className={cn(
          (isLeadVoided || isVoided) ? "opacity-60 bg-gray-50" : "cursor-pointer"
        )}
      >
      {/* Checkbox */}
      {showSelection && (
      <TableCell onClick={(e) => e.stopPropagation()} className="text-center w-[50px]">
        <Checkbox
          checked={isChecked || false}
          onCheckedChange={(checked) => onCheckboxChange(lead.id, !!checked)}
          aria-label={`Select ${lead.contact_name || "lead"}`}
        />
      </TableCell>
      )}

      {/* Created At */}
      <TableCell className="w-[130px]">
        <p className="text-sm text-foreground">{createdAtDate}</p>
        {createdAtTime && (
          <p className="text-xs text-muted-foreground mt-px">{createdAtTime}</p>
        )}
      </TableCell>

      {/* Lead */}
      <TableCell className="w-[260px] max-w-[260px]">
        <div className="flex items-center gap-3 overflow-hidden">
          <div
            className={cn(
              "w-9 h-9 min-w-9 min-h-9 rounded-full text-white flex items-center justify-center text-sm font-bold leading-none shrink-0 overflow-hidden",
              avatarColors[index % avatarColors.length]
            )}
          >
            {initials}
          </div>
          <div className="min-w-0 flex-1 text-left">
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
          {stage === "unqualified" ? "Lost" : stage.charAt(0).toUpperCase() + stage.slice(1)}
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
        {onAssignLead ? (
          <LeadAssignDropdownPresenter
            currentAssignee={lead.assigned_to}
            currentAssigneeName={assignedTo}
            teamMembers={teamMembers}
            onAssign={(memberId) => onAssignLead(lead.id, memberId)}
            isLoading={isAssigning}
            avatarColor={assignedColors[index % assignedColors.length]}
            initials={assignedInitials}
          />
        ) : (
          <div className="text-sm font-medium text-foreground truncate">{assignedTo}</div>
        )}
      </TableCell>

      {/* Actions — Void/Restore buttons */}
      {(onTransferLead || onVoidLead || onRestoreLead || onDeleteForever) && (
      <TableCell onClick={(e) => e.stopPropagation()} className="text-center w-[120px]">
        {isLeadVoided ? (
          /* ── Voided mode — show restore/delete options ── */
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={handleRestore}
              disabled={isRestoring}
              className="p-1.5 rounded-md hover:bg-emerald-50 transition-colors text-emerald-600 hover:text-emerald-700 disabled:opacity-50"
              title="Restore Lead"
            >
              <RotateCcw size={16} />
            </button>
            <button
              onClick={handleDeleteForever}
              disabled={isDeleting}
              className="p-1.5 rounded-md hover:bg-red-50 transition-colors text-red-500 hover:text-red-600 disabled:opacity-50"
              title="Delete Forever"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2">
            {onTransferLead && (
              <button
                onClick={() => onTransferLead(lead)}
                className="p-1.5 rounded-md text-blue-600 transition-colors hover:bg-blue-50 hover:text-blue-700"
                title="Transfer Lead"
              >
                <ArrowRightLeft size={16} />
              </button>
            )}
            {onVoidLead && (
              <button
                onClick={handleVoidClick}
                disabled={isVoiding}
                className="p-1.5 rounded-md hover:bg-red-50 transition-colors text-red-500 hover:text-red-600 disabled:opacity-50"
                title="Mark as Void"
              >
                <Ban size={16} />
              </button>
            )}
          </div>
        )}

        {/* ── DROPDOWN VERSION (COMMENTED FOR FUTURE USE) ── */}
        {/* <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="p-1.5 rounded-md hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-700">
              <MoreVertical size={16} />
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-48">
            {isLeadVoided ? (
              <>
                <DropdownMenuItem
                  disabled={isRestoring}
                  onClick={handleRestore}
                  className="gap-2 text-emerald-600 focus:text-emerald-600"
                >
                  <RotateCcw size={14} />
                  {isRestoring ? "Restoring..." : "Restore Lead"}
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  disabled={isDeleting}
                  onClick={handleDeleteForever}
                  className="gap-2 text-red-500 focus:text-red-500"
                >
                  <Trash2 size={14} />
                  {isDeleting ? "Deleting..." : "Delete Forever"}
                </DropdownMenuItem>
              </>
            ) : (
              <>
                <DropdownMenuItem className="gap-2">
                  <Phone size={14} className="text-green-500" />
                  Call
                </DropdownMenuItem>

                <DropdownMenuItem className="gap-2">
                  <MessageCircle size={14} className="text-green-400" />
                  WhatsApp
                </DropdownMenuItem>

                <DropdownMenuItem className="gap-2">
                  <Mail size={14} className="text-blue-500" />
                  Send Email
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  disabled={isVoiding}
                  onClick={handleVoidClick}
                  className="gap-2 text-red-500 focus:text-red-500"
                >
                  <Ban size={14} />
                  Mark as Void
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu> */}
      </TableCell>
      )}
    </TableRow>

      <VoidLeadDialogPresenter
        isOpen={isVoidDialogOpen}
        onOpenChange={setIsVoidDialogOpen}
        onConfirm={handleVoidConfirm}
        isVoiding={isVoiding}
        leadName={lead.contact_name || "Unknown Lead"}
      />
    </>
  );
}


