"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Users } from "lucide-react";
import { LeadRowPresenter } from "./lead-row.presenter";
import Pagination from "@/components/shared/pagination";
import { EmptyState, NoResultsState } from "@/components/shared/empty-state";
import type { UILeadListItem } from "@/types";
import type { TeamMember } from "./lead-assign-dropdown.presenter";

export type { TeamMember };

const COLUMN_HEADERS: Array<{ label: string; width: string; align?: string }> = [
  { label: "Created At", width: "w-[130px]" },
  { label: "Lead", width: "w-[300px]" },
  { label: "Source", width: "w-[120px]" },
  { label: "Stage", width: "w-[120px]" },
  { label: "Priority", width: "w-[100px]" },
  // "Next Action",  // TODO: Uncomment when needed
  // "Follow-Up",    // TODO: Uncomment when needed
  { label: "Product", width: "w-[180px]" },
  { label: "Assigned To", width: "w-[150px]" },
  // "Last Activity",  // TODO: Uncomment when backend provides this data
  { label: "Actions", width: "w-[120px]" },
];

export interface LeadTablePresenterProps {
  leads: UILeadListItem[];
  isLoading: boolean;
  searchQuery?: string;
  isAllSelected: boolean;
  isIndeterminate: boolean;
  hasSelectedLeads: boolean;
  selectedCount: number;
  totalCount: number;
  showSelectAllBanner: boolean;
  showSelection?: boolean;
  onSelectAllChange: (checked: boolean) => void;
  onSelectAllAcrossPages: () => void;
  onCheckboxChange: (leadId: string, checked: boolean) => void;
  isLeadSelected: (leadId: string) => boolean;
  onEditClick?: (lead: UILeadListItem) => void;
  onDeleteClick?: (lead: UILeadListItem) => void;
  onRowClick?: (lead: UILeadListItem, event: React.MouseEvent) => void;
  onAssignLead?: (leadId: string, memberId: string | null) => void;
  onTransferLead?: (lead: UILeadListItem) => void;
  onVoidLead?: (leadId: string, reason?: string) => Promise<void>;
  onRestoreLead?: (leadId: string) => Promise<void>;
  onDeleteForever?: (leadId: string) => Promise<void>;
  isVoidedTab?: boolean;
  isVoiding?: boolean;
  isRestoring?: boolean;
  isDeleting?: boolean;
  teamMembers?: TeamMember[];
  isAssigning?: boolean;
  dateMode?: "created" | "assigned";
  onAddClick?: () => void;
  // Pagination props
  currentPage: number;
  totalPages: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (items: number) => void;
}

export function LeadTablePresenter({
  leads,
  isLoading,
  searchQuery = "",
  isAllSelected,
  isIndeterminate,
  hasSelectedLeads,
  selectedCount,
  totalCount,
  showSelectAllBanner,
  showSelection = true,
  onSelectAllChange,
  onSelectAllAcrossPages,
  onCheckboxChange,
  isLeadSelected,
  onEditClick,
  onDeleteClick,
  onRowClick,
  onAssignLead,
  onTransferLead,
  onVoidLead,
  onRestoreLead,
  onDeleteForever,
  isVoidedTab = false,
  isVoiding = false,
  isRestoring = false,
  isDeleting = false,
  teamMembers = [],
  isAssigning = false,
  dateMode = "created",
  onAddClick,
  currentPage,
  totalPages,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
}: LeadTablePresenterProps) {
  const showActions = Boolean(onTransferLead || onVoidLead || onRestoreLead || onDeleteForever);
  const dateColumnLabel = dateMode === "assigned" ? "Assigned At" : "Created At";
  const visibleColumnHeaders = (showActions
    ? COLUMN_HEADERS
    : COLUMN_HEADERS.filter((item) => item.label !== "Actions")
  ).map((item) => item.label === "Created At" ? { ...item, label: dateColumnLabel } : item);

  // Show empty state only when not loading and no search query
  if (!isLoading && leads.length === 0 && !searchQuery) {
    return (
      <EmptyState
        icon={Users}
        title="No leads yet"
        description="Start building your pipeline by creating your first lead. Track contacts, manage follow-ups, and convert prospects into customers."
        actionLabel={onAddClick ? "Create first lead" : undefined}
        onAction={onAddClick}
      />
    );
  }

  // Show no results message only when not loading
  if (!isLoading && leads.length === 0 && searchQuery) {
    return <NoResultsState searchQuery={searchQuery} entityName="leads" />;
  }

  return (
    <>
      {/* Selection Banner */}
      {showSelection && hasSelectedLeads && (
        <div className="bg-[#00b87a]/10 text-[#00b87a] px-4 py-2 flex items-center justify-between">
          <span className="text-sm font-medium">
            {showSelectAllBanner
              ? `All ${leads.length} leads on this page are selected.`
              : `${selectedCount} lead(s) selected`}
          </span>
          {showSelectAllBanner && (
            <Button
              variant="link"
              size="sm"
              onClick={onSelectAllAcrossPages}
              className="h-auto p-0 text-sm font-medium text-[#00b87a]"
            >
              Select all {totalCount} leads
            </Button>
          )}
        </div>
      )}

      {/* Table */}
      <div className="data-table-container">
        <Table>
          <TableHeader>
            <TableRow>
              {showSelection && (
                <TableHead className="w-12.5 text-center">
                  <Checkbox
                    checked={isIndeterminate ? "indeterminate" : isAllSelected}
                    onCheckedChange={(value) => onSelectAllChange(Boolean(value))}
                    aria-label="Select all"
                  />
                </TableHead>
              )}
              {visibleColumnHeaders.map((item) => (
                <TableHead key={item.label} className={`${item.align ?? "text-center"} ${item.width}`}>
                  {item.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <LeadTableSkeleton />
            ) : (
              leads.map((lead, index) => (
                <LeadRowPresenter
                  key={lead.id}
                  lead={lead}
                  index={index}
                  isChecked={showSelection && isLeadSelected(lead.id)}
                  showSelection={showSelection}
                  isVoided={isVoidedTab}
                  onCheckboxChange={onCheckboxChange}
                  onEditClick={onEditClick}
                  onDeleteClick={onDeleteClick}
                  onRowClick={onRowClick}
                  onAssignLead={onAssignLead}
                  onTransferLead={onTransferLead}
                  onVoidLead={onVoidLead}
                  onRestoreLead={onRestoreLead}
                  onDeleteForever={onDeleteForever}
                  isVoiding={isVoiding}
                  isRestoring={isRestoring}
                  isDeleting={isDeleting}
                  teamMembers={teamMembers}
                  isAssigning={isAssigning}
                  dateMode={dateMode}
                />
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalCount}
        itemsPerPage={itemsPerPage}
        onPageChange={onPageChange}
        onItemsPerPageChange={onItemsPerPageChange}
      />
    </>
  );
}

function LeadTableSkeleton() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <TableRow key={i}>
          <TableCell className="w-12.5"><Skeleton className="h-4 w-4" /></TableCell>
          <TableCell className="w-32.5"><Skeleton className="h-6 w-20" /></TableCell>
          <TableCell className="w-75"><Skeleton className="h-10 w-40" /></TableCell>
          <TableCell className="w-30"><Skeleton className="h-6 w-20" /></TableCell>
          <TableCell className="w-30"><Skeleton className="h-6 w-20" /></TableCell>
          <TableCell className="w-25"><Skeleton className="h-6 w-16" /></TableCell>
          <TableCell className="w-45"><Skeleton className="h-8 w-20" /></TableCell>
          <TableCell className="w-37.5"><Skeleton className="h-8 w-24" /></TableCell>
          <TableCell className="w-30"><Skeleton className="h-8 w-28" /></TableCell>
        </TableRow>
      ))}
    </>
  );
}

