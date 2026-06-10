"use client";

import { Bell } from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { ReminderRowPresenter } from "./reminder-row.presenter";
import Pagination from "@/components/shared/pagination";
import type { TeamMember } from "@/components/leads/presenters/lead-assign-dropdown.presenter";
import type { ReminderData } from "@/types/reminder/reminder.api";

const COLUMN_HEADERS = [
  { label: "Title",      width: "w-[180px]", align: "text-left" },
  { label: "Contact",    width: "w-[180px]", align: "text-left" },
  { label: "Remind At",  width: "w-[140px]" },
  { label: "Status",     width: "w-[110px]" },
  { label: "Assigned To", width: "w-[140px]", align: "text-center" },
  { label: "Description", width: "w-[200px]" },
  { label: "Created",    width: "w-[120px]" },
  { label: "Actions",    width: "w-[60px]"  },
];

export interface ReminderTablePresenterProps {
  reminders:       ReminderData[];
  isLoading:       boolean;
  teamMembers:     TeamMember[];
  onEdit:          (reminder: ReminderData) => void;
  onDelete:        (reminder: ReminderData) => void;
  onMarkDone:      (reminder: ReminderData) => void;
  onReopen:        (reminder: ReminderData) => void;
  onAssign:        (reminderId: string, leadId: string, memberId: string | null) => void;
  markingDoneId?:  string | null;
  reopeningId?:    string | null;
  deletingId?:     string | null;
  assigningId?:    string | null;
  // Pagination
  currentPage:          number;
  totalPages:           number;
  totalItems:           number;
  itemsPerPage:         number;
  onPageChange:         (page: number) => void;
  onItemsPerPageChange: (items: number) => void;
}

export function ReminderTablePresenter({
  reminders,
  isLoading,
  teamMembers,
  onEdit,
  onDelete,
  onMarkDone,
  onReopen,
  onAssign,
  markingDoneId,
  reopeningId,
  deletingId,
  assigningId,
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
}: ReminderTablePresenterProps) {
  return (
    <div className="bg-white border border-[#e2e6f0] overflow-hidden shadow-sm">
      <div className="data-table-container">
        <Table>
          <TableHeader>
            <TableRow>
              {COLUMN_HEADERS.map((col) => (
                <TableHead key={col.label} className={`${col.align ?? "text-center"} ${col.width}`}>
                  {col.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <ReminderTableSkeleton />
            ) : reminders.length > 0 ? (
              reminders.map((reminder, index) => (
                <ReminderRowPresenter
                  key={reminder.id}
                  reminder={reminder}
                  index={index}
                  teamMembers={teamMembers}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onMarkDone={onMarkDone}
                  onReopen={onReopen}
                  onAssign={onAssign}
                  isMarkingDone={markingDoneId === reminder.id}
                  isReopening={reopeningId === reminder.id}
                  isDeleting={deletingId === reminder.id}
                  isAssigning={assigningId === reminder.id}
                />
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={8} className="h-32 text-center">
                  <Bell className="mx-auto h-8 w-8 text-muted-foreground/40 mb-2" />
                  <span className="text-muted-foreground">No reminders found</span>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        itemsPerPage={itemsPerPage}
        onPageChange={onPageChange}
        onItemsPerPageChange={onItemsPerPageChange}
      />
    </div>
  );
}

function ReminderTableSkeleton() {
  return (
    <>
      {Array.from({ length: 6 }).map((_, i) => (
        <TableRow key={i}>
          <TableCell><Skeleton className="h-8 w-36" /></TableCell>
          <TableCell><Skeleton className="h-8 w-36" /></TableCell>
          <TableCell><Skeleton className="h-8 w-28 mx-auto" /></TableCell>
          <TableCell><Skeleton className="h-6 w-20 mx-auto" /></TableCell>
          <TableCell><Skeleton className="h-6 w-24 mx-auto" /></TableCell>
          <TableCell><Skeleton className="h-6 w-32 mx-auto" /></TableCell>
          <TableCell><Skeleton className="h-6 w-20 mx-auto" /></TableCell>
          <TableCell><Skeleton className="h-8 w-8 mx-auto" /></TableCell>
        </TableRow>
      ))}
    </>
  );
}
