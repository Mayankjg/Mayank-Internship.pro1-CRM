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
import { EmptyState, NoResultsState } from "@/components/shared/empty-state";
import type { TeamMember } from "@/components/leads/presenters/lead-assign-dropdown.presenter";
import type { ReminderData } from "@/types/reminder/reminder.api";

const COLUMN_HEADERS = [
  { label: "Remind At",  width: "w-[140px]" },
  { label: "Title",      width: "w-[180px]", align: "text-left" },
  { label: "Description", width: "w-[200px]" },
  { label: "Contact",    width: "w-[180px]", align: "text-left" },
  { label: "Assigned To", width: "w-[140px]", align: "text-center" },
  { label: "Status",     width: "w-[110px]" },
  { label: "Created",    width: "w-[120px]" },
  { label: "Actions",    width: "w-[60px]"  },
];

export interface ReminderTablePresenterProps {
  reminders:       ReminderData[];
  isLoading:       boolean;
  searchQuery?:    string;
  teamMembers:     TeamMember[];
  onEdit?:         (reminder: ReminderData) => void;
  onDelete?:       (reminder: ReminderData) => void;
  onMarkDone?:     (reminder: ReminderData) => void;
  onReopen?:       (reminder: ReminderData) => void;
  onAssign?:       (reminderId: string, leadId: string | null, memberId: string | null) => void;
  markingDoneId?:  string | null;
  reopeningId?:    string | null;
  deletingId?:     string | null;
  assigningId?:    string | null;
  onAddClick?:     () => void;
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
  searchQuery = "",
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
  onAddClick,
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
}: ReminderTablePresenterProps) {
  const showActions = Boolean(onEdit || onDelete || onMarkDone || onReopen);
  // Show empty state only when not loading and no search query
  if (!isLoading && reminders.length === 0 && !searchQuery) {
    return (
      <EmptyState
        icon={Bell}
        title="No reminders yet"
        description="Never miss a follow-up again. Create reminders to stay on top of your leads and important tasks."
        actionLabel={onAddClick ? "Create first reminder" : undefined}
        onAction={onAddClick}
      />
    );
  }

  // Show no results message only when not loading
  if (!isLoading && reminders.length === 0 && searchQuery) {
    return <NoResultsState searchQuery={searchQuery} entityName="reminders" />;
  }

  return (
    <div className="bg-white border border-[#e2e6f0] overflow-hidden shadow-sm">
      <div className="data-table-container">
        <Table>
          <TableHeader>
            <TableRow>
              {COLUMN_HEADERS.filter((col) => showActions || col.label !== "Actions").map((col) => (
                <TableHead key={col.label} className={`${col.align ?? "text-center"} ${col.width}`}>
                  {col.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <ReminderTableSkeleton showActions={showActions} />
            ) : (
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
                  showActions={showActions}
                  isMarkingDone={markingDoneId === reminder.id}
                  isReopening={reopeningId === reminder.id}
                  isDeleting={deletingId === reminder.id}
                  isAssigning={assigningId === reminder.id}
                />
              ))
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

function ReminderTableSkeleton({ showActions }: { showActions: boolean }) {
  return (
    <>
      {Array.from({ length: 6 }).map((_, i) => (
        <TableRow key={i}>
          <TableCell><Skeleton className="h-8 w-28 mx-auto" /></TableCell>
          <TableCell><Skeleton className="h-8 w-36" /></TableCell>
          <TableCell><Skeleton className="h-6 w-32 mx-auto" /></TableCell>
          <TableCell><Skeleton className="h-8 w-36" /></TableCell>
          <TableCell><Skeleton className="h-6 w-24 mx-auto" /></TableCell>
          <TableCell><Skeleton className="h-6 w-20 mx-auto" /></TableCell>
          <TableCell><Skeleton className="h-6 w-20 mx-auto" /></TableCell>
          {showActions && (
            <TableCell><Skeleton className="h-8 w-8 mx-auto" /></TableCell>
          )}
        </TableRow>
      ))}
    </>
  );
}
