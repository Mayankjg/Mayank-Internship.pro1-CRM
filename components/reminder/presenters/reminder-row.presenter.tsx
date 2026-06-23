"use client";

import { MoreVertical, CheckCircle, RotateCcw, Pencil, Trash2 } from "lucide-react";
import { TableCell, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LeadAssignDropdownPresenter } from "@/components/leads/presenters/lead-assign-dropdown.presenter";
import type { TeamMember } from "@/components/leads/presenters/lead-assign-dropdown.presenter";
import type { ReminderData } from "@/types/reminder/reminder.api";

export interface ReminderRowPresenterProps {
  reminder:       ReminderData;
  index:          number;
  teamMembers:    TeamMember[];
  onEdit?:        (reminder: ReminderData) => void;
  onDelete?:      (reminder: ReminderData) => void;
  onMarkDone?:    (reminder: ReminderData) => void;
  onReopen?:      (reminder: ReminderData) => void;
  onAssign?:      (reminderId: string, leadId: string, memberId: string | null) => void;
  isMarkingDone?: boolean;
  isReopening?:   boolean;
  isDeleting?:    boolean;
  isAssigning?:   boolean;
  showActions?:   boolean;
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
}

export function ReminderRowPresenter({
  reminder,
  index,
  teamMembers,
  onEdit,
  onDelete,
  onMarkDone,
  onReopen,
  onAssign,
  isMarkingDone = false,
  isReopening   = false,
  isDeleting    = false,
  isAssigning   = false,
  showActions = Boolean(onEdit || onDelete || onMarkDone || onReopen),
}: ReminderRowPresenterProps) {
  const isPending   = reminder.status === "pending";
  const isCompleted = reminder.status === "completed";

  const remindDate = formatDate(reminder.remind_at);
  const remindTime = formatTime(reminder.remind_at);
  const isOverdue  = isPending && new Date(reminder.remind_at) < new Date();

  // Avatar prep
  const assignedName = reminder.assigned_to_name || "Unassigned";
  const assignedInitials = assignedName === "Unassigned"
    ? "?"
    : assignedName.split(" ").filter(n => n.length > 0).map(n => n[0]).join("").toUpperCase().slice(0, 2);
  
  const assignedColors = [
    "bg-[#4ade80]", "bg-[#60a5fa]", "bg-[#a78bfa]",
    "bg-[#fb923c]", "bg-[#f472b6]", "bg-[#22d3ee]",
  ];

  return (
    <TableRow className={isCompleted ? "opacity-60" : ""}>
      {/* Title */}
      <TableCell className="text-left">
        <p className="text-sm font-semibold text-foreground truncate max-w-45">{reminder.title}</p>
      </TableCell>

      {/* Lead Title — from lead_title in the reminder response */}
      <TableCell className="text-left">
        {reminder.lead_title ? (
          <p className="text-sm text-muted-foreground truncate max-w-45">{reminder.lead_title}</p>
        ) : (
          <span className="text-sm text-muted-foreground">—</span>
        )}
      </TableCell>

      {/* Remind At */}
      <TableCell className="text-center">
        <p className={`text-sm font-medium ${isOverdue ? "text-red-500" : "text-foreground"}`}>{remindDate}</p>
        <p className="text-xs text-muted-foreground">{remindTime}</p>
      </TableCell>

      {/* Status */}
      <TableCell className="text-center">
        <Badge variant={isPending ? (isOverdue ? "red" : "yellow") : "green"}>
          {isPending ? (isOverdue ? "Overdue" : "Pending") : "Completed"}
        </Badge>
      </TableCell>

      {/* Assigned To */}
      <TableCell onClick={(e) => e.stopPropagation()} className="text-center w-37.5">
        {onAssign ? (
          <LeadAssignDropdownPresenter
            currentAssignee={reminder.assigned_to}
            currentAssigneeName={reminder.assigned_to_name}
            teamMembers={teamMembers}
            onAssign={(memberId) => onAssign(reminder.id, reminder.lead_id, memberId)}
            isLoading={isAssigning}
            avatarColor={assignedColors[index % assignedColors.length]}
            initials={assignedInitials}
          />
        ) : (
          <div className="mx-auto flex w-[140px] items-center gap-2 rounded border border-gray-200 px-2 py-1.5">
            <div className={`w-7 h-7 min-w-7 rounded-full text-white text-xs-minus font-bold flex items-center justify-center ${assignedColors[index % assignedColors.length]}`}>
              {assignedInitials}
            </div>
            <span className="truncate text-xs-plus font-medium text-foreground">{assignedName}</span>
          </div>
        )}
      </TableCell>

      {/* Description */}
      <TableCell className="text-center max-w-50">
        <p className="text-sm text-muted-foreground truncate max-w-45 mx-auto">
          {reminder.description || "—"}
        </p>
      </TableCell>

      {/* Created At */}
      <TableCell className="text-center">
        <p className="text-sm">{formatDate(reminder.created_at)}</p>
      </TableCell>

      {/* Actions */}
      {showActions && (
        <TableCell className="text-center w-13" onClick={(e) => e.stopPropagation()}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="p-1.5 rounded-md hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-700">
                <MoreVertical size={16} />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {isPending && onMarkDone && (
                <DropdownMenuItem
                  disabled={isMarkingDone}
                  onClick={() => onMarkDone(reminder)}
                  className="gap-2 text-green-600 focus:text-green-600"
                >
                  <CheckCircle size={14} />
                  {isMarkingDone ? "Marking..." : "Mark as Done"}
                </DropdownMenuItem>
              )}
              {!isPending && onReopen && (
                <DropdownMenuItem
                  disabled={isReopening}
                  onClick={() => onReopen(reminder)}
                  className="gap-2 text-blue-500 focus:text-blue-500"
                >
                  <RotateCcw size={14} />
                  {isReopening ? "Reopening..." : "Reopen"}
                </DropdownMenuItem>
              )}
              {onEdit && (
                <DropdownMenuItem onClick={() => onEdit(reminder)} className="gap-2">
                  <Pencil size={14} />
                  Edit
                </DropdownMenuItem>
              )}
              {(onEdit || onDelete) && <DropdownMenuSeparator />}
              {onDelete && (
                <DropdownMenuItem
                  disabled={isDeleting}
                  onClick={() => onDelete(reminder)}
                  className="gap-2 text-red-500 focus:text-red-500"
                >
                  <Trash2 size={14} />
                  {isDeleting ? "Deleting..." : "Delete"}
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </TableCell>
      )}    </TableRow>
  );
}
