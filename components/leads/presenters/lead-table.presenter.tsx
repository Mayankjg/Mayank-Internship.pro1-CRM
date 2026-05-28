"use client";

import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { LeadRowPresenter } from "./lead-row.presenter";
import Pagination from "@/components/shared/pagination";
import type { UILead } from "@/types";
import type { TeamMember } from "./lead-assign-dropdown.presenter";

export type { TeamMember };

const COLUMN_HEADERS = [
  "Lead",
  "Source",
  "Stage",
  "Priority",
  "Next Action",
  "Follow-Up",
  "Product",
  "Assigned To",
  // "Last Activity",  // TODO: Uncomment when backend provides this data
  "Actions",
];

export interface LeadTablePresenterProps {
  leads: UILead[];
  isLoading: boolean;
  isAllSelected: boolean;
  isIndeterminate: boolean;
  hasSelectedLeads: boolean;
  selectedCount: number;
  totalCount: number;
  showSelectAllBanner: boolean;
  onSelectAllChange: (checked: boolean) => void;
  onSelectAllAcrossPages: () => void;
  onCheckboxChange: (leadId: string, checked: boolean) => void;
  isLeadSelected: (leadId: string) => boolean;
  onEditClick?: (lead: UILead) => void;
  onDeleteClick?: (lead: UILead) => void;
  onRowClick?: (lead: UILead) => void;
  onAssignLead?: (leadId: string, memberId: string | null) => void;
  teamMembers?: TeamMember[];
  isAssigning?: boolean;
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
  isAllSelected,
  isIndeterminate,
  hasSelectedLeads,
  selectedCount,
  totalCount,
  showSelectAllBanner,
  onSelectAllChange,
  onSelectAllAcrossPages,
  onCheckboxChange,
  isLeadSelected,
  onEditClick,
  onDeleteClick,
  onRowClick,
  onAssignLead,
  teamMembers = [],
  isAssigning = false,
  currentPage,
  totalPages,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
}: LeadTablePresenterProps) {
  return (
    <>
      {/* Selection Banner */}
      {hasSelectedLeads && (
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
              <TableHead className="w-[50px] text-center">
                <Checkbox
                  checked={isIndeterminate ? "indeterminate" : isAllSelected}
                  onCheckedChange={(value) => onSelectAllChange(Boolean(value))}
                  aria-label="Select all"
                />
              </TableHead>
              {COLUMN_HEADERS.map((item) => (
                <TableHead key={item}>
                  {item}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <LeadTableSkeleton />
            ) : leads.length === 0 ? (
              <TableRow>
                <TableHead colSpan={COLUMN_HEADERS.length + 1} className="h-24 text-center">
                  No leads found.
                </TableHead>
              </TableRow>
            ) : (
              leads.map((lead, index) => (
                <LeadRowPresenter
                  key={lead.id}
                  lead={lead}
                  index={index}
                  isChecked={isLeadSelected(lead.id)}
                  onCheckboxChange={onCheckboxChange}
                  onEditClick={onEditClick}
                  onDeleteClick={onDeleteClick}
                  onRowClick={onRowClick}
                  onAssignLead={onAssignLead}
                  teamMembers={teamMembers}
                  isAssigning={isAssigning}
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
          <TableHead><Skeleton className="h-4 w-4" /></TableHead>
          <TableHead><Skeleton className="h-10 w-40" /></TableHead>
          <TableHead><Skeleton className="h-6 w-20" /></TableHead>
          <TableHead><Skeleton className="h-6 w-20" /></TableHead>
          <TableHead><Skeleton className="h-6 w-16" /></TableHead>
          <TableHead><Skeleton className="h-8 w-28" /></TableHead>
          <TableHead><Skeleton className="h-8 w-20" /></TableHead>
          <TableHead><Skeleton className="h-8 w-20" /></TableHead>
          <TableHead><Skeleton className="h-8 w-24" /></TableHead>
          <TableHead><Skeleton className="h-8 w-24" /></TableHead>
          <TableHead><Skeleton className="h-8 w-28" /></TableHead>
        </TableRow>
      ))}
    </>
  );
}
