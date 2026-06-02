"use client";

import React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { SlidersHorizontal } from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import Pagination from "@/components/shared/pagination";
import { DealRowPresenter } from "./deal-row.presenter";
import type { Deal } from "@/types/deal";

interface DealTablePresenterProps {
  deals: Deal[];
  selectedIds: Set<string>;
  isAllSelected: boolean;
  onSelectAll: (checked: boolean) => void;
  onSelectRow: (id: string, checked: boolean) => void;
  onEdit: (deal: Deal) => void;
  onDelete: (id: string) => void;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (size: number) => void;
}

export function DealTablePresenter({
  deals,
  selectedIds,
  isAllSelected,
  onSelectAll,
  onSelectRow,
  onEdit,
  onDelete,
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
}: DealTablePresenterProps) {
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
                  className="cursor-pointer"
                />
              </TableHead>
              <TableHead className="text-center">Title</TableHead>
              <TableHead className="text-center">Amount</TableHead>
              <TableHead className="text-center">Contact</TableHead>
              <TableHead className="text-center">Activity</TableHead>
              <TableHead className="text-center">Stage</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-center">Last Updated</TableHead>
              <TableHead className="text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {deals.length > 0 ? (
              deals.map((deal) => (
                <DealRowPresenter
                  key={deal.id}
                  deal={deal}
                  isSelected={selectedIds.has(deal.id)}
                  onSelect={onSelectRow}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={9}
                  className="text-center py-12 text-muted-foreground"
                >
                  <SlidersHorizontal className="mx-auto h-8 w-8 text-muted-foreground/30 mb-2 animate-pulse" />
                  No deals found. Try adjusting your filter parameters.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Table Footer Pagination */}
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