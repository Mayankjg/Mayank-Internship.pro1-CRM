"use client";

import { SlidersHorizontal } from "lucide-react";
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
import type { UIContact } from "@/types/contact";

export interface ContactTablePresenterProps {
  contacts: UIContact[];
  selectedIds: Set<string>;
  isAllSelected: boolean;
  isLoading: boolean;
  onSelectAll: (checked: boolean) => void;
  onSelectRow: (id: string, checked: boolean) => void;
  onEdit: (contact: UIContact) => void;
  onDelete: (contact: UIContact) => void;
  onCall: (contact: UIContact) => void;
  // Pagination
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
  onSelectAll,
  onSelectRow,
  onEdit,
  onDelete,
  onCall,
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
}: ContactTablePresenterProps) {
  return (
    <div className="bg-white border border-[#e2e6f0] overflow-hidden shadow-sm">
      <div className="data-table-container">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px] text-center">
                <Checkbox
                  checked={isAllSelected}
                  onCheckedChange={onSelectAll}
                  aria-label="Select all"
                />
              </TableHead>
              <TableHead className="text-center">Name</TableHead>
              <TableHead className="text-center">Phone</TableHead>
              <TableHead className="text-center">Email</TableHead>
              <TableHead className="text-center">Company</TableHead>
              <TableHead className="text-center">Job Title</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <ContactTableSkeleton />
            ) : contacts.length > 0 ? (
              contacts.map((contact) => (
                <ContactRowPresenter
                  key={contact.id}
                  contact={contact}
                  isSelected={selectedIds.has(contact.id)}
                  onSelect={onSelectRow}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onCall={onCall}
                />
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center">
                  <SlidersHorizontal className="mx-auto h-8 w-8 text-muted-foreground/50 mb-2" />
                  <span className="text-muted-foreground">No contacts found matching criteria.</span>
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

function ContactTableSkeleton() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <TableRow key={i}>
          <TableCell><Skeleton className="h-5 w-5" /></TableCell>
          <TableCell><Skeleton className="h-10 w-40" /></TableCell>
          <TableCell><Skeleton className="h-8 w-32" /></TableCell>
          <TableCell><Skeleton className="h-8 w-36" /></TableCell>
          <TableCell><Skeleton className="h-8 w-28" /></TableCell>
          <TableCell><Skeleton className="h-8 w-24" /></TableCell>
          <TableCell><Skeleton className="h-6 w-20" /></TableCell>
          <TableCell><Skeleton className="h-8 w-28" /></TableCell>
        </TableRow>
      ))}
    </>
  );
}
