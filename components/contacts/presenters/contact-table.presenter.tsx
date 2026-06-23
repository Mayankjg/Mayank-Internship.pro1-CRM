"use client";

import { Users } from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { ContactRowPresenter } from "./contact-row.presenter";
import Pagination from "@/components/shared/pagination";
import { EmptyState, NoResultsState } from "@/components/shared/empty-state";
import type { UIContact } from "@/types/contact";

export interface ContactTablePresenterProps {
  contacts: UIContact[];
  selectedIds: Set<string>;
  isAllSelected: boolean;
  isLoading: boolean;
  searchQuery?: string;
  onSelectAll: (checked: boolean) => void;
  onSelectRow: (id: string, checked: boolean) => void;
  showSelection?: boolean;
  onEdit?: (contact: UIContact) => void;
  onDelete?: (contact: UIContact) => void;
  onCall: (contact: UIContact) => void;
  onAddClick?: () => void;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (items: number) => void;
}

export function ContactTablePresenter({
  contacts,
  selectedIds,
  isAllSelected,
  isLoading,
  searchQuery = "",
  onSelectAll,
  onSelectRow,
  showSelection = true,
  onEdit,
  onDelete,
  onCall,
  onAddClick,
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
}: ContactTablePresenterProps) {
  const showActions = Boolean(onCall || onEdit || onDelete);

  if (!isLoading && contacts.length === 0 && !searchQuery) {
    return (
      <EmptyState
        icon={Users}
        title="No contacts yet"
        description="Build your network by adding contacts. Store contact information, track interactions, and manage relationships all in one place."
        actionLabel={onAddClick ? "Create first contact" : undefined}
        onAction={onAddClick}
      />
    );
  }

  if (!isLoading && contacts.length === 0 && searchQuery) {
    return <NoResultsState searchQuery={searchQuery} entityName="contacts" />;
  }

  return (
    <div className="bg-white border border-[#e2e6f0] overflow-hidden shadow-sm">
      <div className="data-table-container">
        <Table>
          <TableHeader>
            <TableRow>
              {showSelection && (
                <TableHead className="w-[50px] text-center">
                  <Checkbox
                    checked={isAllSelected}
                    onCheckedChange={onSelectAll}
                    aria-label="Select all"
                  />
                </TableHead>
              )}
              <TableHead className="text-center">Name</TableHead>
              <TableHead className="text-center">Phone</TableHead>
              <TableHead className="text-center">Email</TableHead>
              <TableHead className="text-center">Company</TableHead>
              <TableHead className="text-center">Job Title</TableHead>
              <TableHead className="text-center">Status</TableHead>
              {showActions && <TableHead className="text-center">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <ContactTableSkeleton showSelection={showSelection} showActions={showActions} />
            ) : (
              contacts.map((contact) => (
                <ContactRowPresenter
                  key={contact.id}
                  contact={contact}
                  isSelected={showSelection && selectedIds.has(contact.id)}
                  showSelection={showSelection}
                  onSelect={onSelectRow}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onCall={onCall}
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

function ContactTableSkeleton({
  showSelection,
  showActions,
}: {
  showSelection: boolean;
  showActions: boolean;
}) {
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <TableRow key={i}>
          {showSelection && <TableCell><Skeleton className="h-5 w-5" /></TableCell>}
          <TableCell><Skeleton className="h-10 w-40" /></TableCell>
          <TableCell><Skeleton className="h-8 w-32" /></TableCell>
          <TableCell><Skeleton className="h-8 w-36" /></TableCell>
          <TableCell><Skeleton className="h-8 w-28" /></TableCell>
          <TableCell><Skeleton className="h-8 w-24" /></TableCell>
          <TableCell><Skeleton className="h-6 w-20" /></TableCell>
          {showActions && <TableCell><Skeleton className="h-8 w-28" /></TableCell>}
        </TableRow>
      ))}
    </>
  );
}
