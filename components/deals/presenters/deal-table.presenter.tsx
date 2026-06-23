"use client";

import React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Handshake } from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import Pagination from "@/components/shared/pagination";
import { EmptyState, NoResultsState } from "@/components/shared/empty-state";
import { DealRowPresenter } from "./deal-row.presenter";
import { Skeleton } from "@/components/ui/skeleton";
import type { TeamMember } from "@/components/leads/presenters/lead-assign-dropdown.presenter";
import type { UIDeal } from "@/types";

interface DealTablePresenterProps {
  deals:                UIDeal[];
  isLoading?:           boolean;
  searchQuery?:         string;
  selectedIds:          Set<string>;
  isAllSelected:        boolean;
  onSelectAll:          (checked: boolean) => void;
  onSelectRow:          (id: string, checked: boolean) => void;
  showSelection?:       boolean;
  onEdit?:              (deal: UIDeal) => void;
  onDelete?:            (id: string) => void;
  onRowClick?:          (deal: UIDeal) => void;
  onAssignDeal?:        (dealId: string, memberId: string | null) => void;
  teamMembers?:         TeamMember[];
  isAssigning?:         boolean;
  onAddClick?:          () => void;
  currentPage:          number;
  totalPages:           number;
  totalItems:           number;
  itemsPerPage:         number;
  onPageChange:         (page: number) => void;
  onItemsPerPageChange: (size: number) => void;
}

export function DealTablePresenter({
  deals,
  isLoading = false,
  searchQuery = "",
  selectedIds,
  isAllSelected,
  onSelectAll,
  onSelectRow,
  showSelection = true,
  onEdit,
  onDelete,
  onRowClick,
  onAssignDeal,
  teamMembers = [],
  isAssigning = false,
  onAddClick,
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
}: DealTablePresenterProps) {
  const showActions = Boolean(onEdit || onDelete);

  if (!isLoading && deals.length === 0 && !searchQuery) {
    return (
      <EmptyState
        icon={Handshake}
        title="No deals yet"
        description="Track active opportunities, manage pipeline stages, and turn qualified prospects into revenue."
        actionLabel={onAddClick ? "Create first deal" : undefined}
        onAction={onAddClick}
      />
    );
  }

  if (!isLoading && deals.length === 0 && searchQuery) {
    return <NoResultsState searchQuery={searchQuery} entityName="deals" />;
  }

  return (
    <>
      <div className="data-table-container">
        <Table>
          <TableHeader>
            <TableRow>
              {showSelection && (
                <TableHead className="w-12.5 text-center">
                  <Checkbox
                    checked={isAllSelected}
                    onCheckedChange={onSelectAll}
                    aria-label="Select all"
                    className="cursor-pointer"
                  />
                </TableHead>
              )}
              <TableHead className="text-center">Title</TableHead>
              <TableHead className="text-center">Amount</TableHead>
              <TableHead className="text-center">Contact</TableHead>
              <TableHead className="text-center">Stage</TableHead>
              <TableHead className="text-center">Last Updated</TableHead>
              <TableHead className="text-center">Assigned To</TableHead>
              {showActions && <TableHead className="text-center">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <DealTableSkeleton showSelection={showSelection} showActions={showActions} />
            ) : (
              deals.map((deal, index) => (
                <DealRowPresenter
                  key={deal.id}
                  deal={deal}
                  index={index}
                  isSelected={showSelection && selectedIds.has(deal.id)}
                  showSelection={showSelection}
                  onSelect={onSelectRow}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onRowClick={onRowClick}
                  onAssignDeal={onAssignDeal}
                  teamMembers={teamMembers}
                  isAssigning={isAssigning}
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
    </>
  );
}

function DealTableSkeleton({
  showSelection,
  showActions,
}: {
  showSelection: boolean;
  showActions: boolean;
}) {
  return (
    <>
      {Array.from({ length: 6 }).map((_, index) => (
        <TableRow key={index}>
          {showSelection && (
            <TableCell className="text-center">
              <Skeleton className="mx-auto h-5 w-5 rounded" />
            </TableCell>
          )}
          <TableCell>
            <Skeleton className="mx-auto h-4 w-32" />
          </TableCell>
          <TableCell>
            <Skeleton className="mx-auto h-4 w-24" />
          </TableCell>
          <TableCell>
            <Skeleton className="mx-auto h-4 w-28" />
          </TableCell>
          <TableCell>
            <Skeleton className="mx-auto h-6 w-20 rounded-full" />
          </TableCell>
          <TableCell>
            <Skeleton className="mx-auto h-4 w-24" />
          </TableCell>
          <TableCell>
            <Skeleton className="mx-auto h-4 w-28" />
          </TableCell>
          {showActions && (
            <TableCell>
              <div className="flex justify-center gap-2">
                <Skeleton className="h-8 w-8 rounded" />
                <Skeleton className="h-8 w-8 rounded" />
              </div>
            </TableCell>
          )}
        </TableRow>
      ))}
    </>
  );
}
