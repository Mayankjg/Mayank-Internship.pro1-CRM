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
import { LeadRowPresenter } from "./lead-row.presenter";
import type { Lead } from "@/types/lead";

const COLUMN_COUNT = 7; // checkbox + Name + Email + Phone + Company + Status + Actions

export interface LeadTablePresenterProps {
  leads: Lead[];
  isLoading: boolean;
  // Selection state
  isAllSelected: boolean;
  isIndeterminate: boolean;
  hasSelectedLeads: boolean;
  selectedCount: number;
  totalCount: number;
  showSelectAllBanner: boolean;
  // Selection handlers
  onSelectAllChange: (checked: boolean) => void;
  onSelectAllAcrossPages: () => void;
  onCheckboxChange: (leadId: number, checked: boolean) => void;
  isLeadSelected: (leadId: number) => boolean;
  // Action handlers
  onEditClick?: (lead: Lead) => void;
  onDeleteClick?: (lead: Lead) => void;
  onRowClick?: (lead: Lead) => void;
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
}: LeadTablePresenterProps) {
  return (
    <div className="space-y-3">
      {/* Selection banner */}
      {hasSelectedLeads && (
        <div className="bg-primary/10 text-primary px-4 py-2 rounded-lg flex items-center justify-between">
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
              className="h-auto p-0 text-sm font-medium"
            >
              Select all {totalCount} leads
            </Button>
          )}
        </div>
      )}

      <div className="data-table-container">
        <Table className="table-fixed">
          <colgroup>
            <col className="w-[60px]" />
            <col className="w-[180px]" />
            <col className="w-[200px]" />
            <col className="w-[160px]" />
            <col className="w-[160px]" />
            <col className="w-[120px]" />
            <col className="w-[120px]" />
          </colgroup>
          <TableHeader>
            <TableRow>
              <TableHead className="text-center">
                <Checkbox
                  checked={isIndeterminate ? "indeterminate" : isAllSelected}
                  onCheckedChange={(value) => onSelectAllChange(Boolean(value))}
                  aria-label="Select all"
                />
              </TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <LeadTableSkeleton />
            ) : leads.length === 0 ? (
              <TableRow>
                <TableCell colSpan={COLUMN_COUNT}>
                  <div className="table-empty-state">
                    <p>No leads found.</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              leads.map((lead) => (
                <LeadRowPresenter
                  key={lead.id}
                  lead={lead}
                  isChecked={isLeadSelected(lead.id)}
                  onCheckboxChange={onCheckboxChange}
                  onEditClick={onEditClick}
                  onDeleteClick={onDeleteClick}
                  onRowClick={onRowClick}
                />
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function LeadTableSkeleton() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <TableRow key={i} className="table-loading-row">
          <TableCell>
            <Skeleton className="h-4 w-4 mx-auto" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-32 mx-auto" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-36 mx-auto" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-28 mx-auto" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-24 mx-auto" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-6 w-20 mx-auto rounded-full" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-8 w-20 mx-auto rounded-full" />
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}
