"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (items: number) => void;
}

export default function Pagination({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
}: PaginationProps) {
  const [activePage, setActivePage] = useState(currentPage || 1);
  const [windowStart, setWindowStart] = useState(1);
  const windowSize = 5;

  // Sync with prop changes
  useEffect(() => {
    setActivePage(currentPage || 1);

    // Only adjust window if currentPage goes outside of visible range
    const currentWindowEnd = windowStart + windowSize - 1;
    
    if (currentPage < windowStart) {
      setWindowStart(currentPage);
    } else if (currentPage > currentWindowEnd) {
      setWindowStart(Math.max(1, currentPage - windowSize + 1));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage]);

  // Scroll window left/right (NOT selecting directly)
  const handlePrevArrow = () => {
    setWindowStart((prev) => Math.max(prev - 1, 1));
  };

  const handleNextArrow = () => {
    setWindowStart((prev) => {
      const maxWindowStart = Math.max(1, totalPages - windowSize + 1);
      return Math.min(prev + 1, maxWindowStart);
    });
  };

  // Handle page change
  const handlePageClick = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return;

    setActivePage(newPage);
    onPageChange(newPage);

    // Auto-adjust window so activePage stays visible
    if (newPage < windowStart) {
      setWindowStart(newPage);
    } else if (newPage > windowStart + windowSize - 1) {
      setWindowStart(newPage - windowSize + 1);
    }
  };

  const handlePrevPage = () => handlePageClick(activePage - 1);
  const handleNextPage = () => handlePageClick(activePage + 1);

  const safeTotal = typeof totalItems === "number" && totalItems > 0 ? totalItems : 0;
  const safeLimit = typeof itemsPerPage === "number" && itemsPerPage > 0 ? itemsPerPage : 25;
  const safeTotalPages = typeof totalPages === "number" && totalPages > 0 ? totalPages : 1;

  const getPageNumbers = () => {
    const start = windowStart;
    const end = Math.min(start + windowSize - 1, totalPages);

    const pages: number[] = [];
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  const startItem = safeTotal > 0 ? (activePage - 1) * safeLimit + 1 : 0;
  const endItem = Math.min(activePage * safeLimit, safeTotal);

  return (
    <div className="w-full">
      {/* Desktop / Large screens */}
      <div className="hidden md:flex flex-col md:flex-row justify-between items-center gap-4 bg-background border-t border-border p-4">
        {/* Rows per page selector */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Rows per page:</span>
          <Select
            value={String(safeTotal < safeLimit ? safeTotal : safeLimit)}
            onValueChange={(value) => onItemsPerPageChange(Number(value))}
          >
            <SelectTrigger className="w-[80px] h-8">
              <SelectValue placeholder={String(safeTotal < safeLimit ? safeTotal : safeLimit)} />
            </SelectTrigger>
            <SelectContent position="popper" side="bottom" align="start">
              {[25, 50, 100, 200].map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
              {safeTotal > 0 && safeTotal < safeLimit && !([25, 50, 100, 200].includes(safeTotal)) && (
                <SelectItem value={String(safeTotal)}>{safeTotal}</SelectItem>
              )}
            </SelectContent>
          </Select>
        </div>

        {/* Pagination buttons */}
        <div className="flex items-center space-x-1">
          <button
            type="button"
            onClick={handlePrevPage}
            disabled={activePage === 1}
            className={`p-1.5 rounded-md transition-all duration-300 ease-in-out transform hover:scale-105 ${
              activePage === 1
                ? "text-muted-foreground/50 cursor-not-allowed"
                : "text-foreground hover:bg-muted hover:shadow-sm"
            }`}
          >
            Prev
          </button>

          <button
            type="button"
            onClick={handlePrevArrow}
            disabled={windowStart <= 1}
            className={`p-1.5 rounded-md transition-all duration-300 ease-in-out transform ${
              windowStart <= 1
                ? "text-muted-foreground/50 opacity-50 cursor-not-allowed"
                : "text-foreground hover:bg-muted hover:shadow-sm hover:scale-105 cursor-pointer"
            }`}
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          {getPageNumbers().map((pageNum) => (
            <button
              type="button"
              key={pageNum}
              onClick={() => handlePageClick(pageNum)}
              className={`w-8 h-8 flex items-center justify-center rounded-full text-sm transition-all duration-300 ease-in-out transform hover:scale-105 ${
                activePage === pageNum
                  ? "bg-[#00b87a] text-white shadow-md"
                  : "text-foreground hover:bg-muted hover:shadow-sm"
              }`}
            >
              {pageNum}
            </button>
          ))}

          <button
            type="button"
            onClick={handleNextArrow}
            disabled={totalPages <= windowSize || windowStart >= totalPages - windowSize + 1}
            className={`p-1.5 rounded-md transition-all duration-300 ease-in-out transform ${
              totalPages <= windowSize || windowStart >= totalPages - windowSize + 1
                ? "text-muted-foreground/50 opacity-50 cursor-not-allowed"
                : "text-foreground hover:bg-muted hover:shadow-sm hover:scale-105 cursor-pointer"
            }`}
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={handleNextPage}
            disabled={activePage === safeTotalPages}
            className={`p-1.5 rounded-md transition-all duration-300 ease-in-out transform hover:scale-105 ${
              activePage === safeTotalPages
                ? "text-muted-foreground/50 cursor-not-allowed"
                : "text-foreground hover:bg-muted hover:shadow-sm"
            }`}
          >
            Next
          </button>
        </div>

        {/* Results info */}
        <div className="text-sm text-muted-foreground">
          Showing{" "}
          <span className="font-medium">
            {startItem}
            {safeTotal > 0 && <>-{endItem}</>}
          </span>{" "}
          of <span className="font-medium">{safeTotal}</span> results
        </div>
      </div>

      {/* Mobile / Tablet */}
      <div className="flex md:hidden items-center bg-background border-t border-border p-3 overflow-x-auto whitespace-nowrap gap-3">
        {/* Rows per page */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Rows:</span>
          <Select
            value={String(safeTotal < safeLimit ? safeTotal : safeLimit)}
            onValueChange={(value) => onItemsPerPageChange(Number(value))}
          >
            <SelectTrigger className="w-[70px] h-8">
              <SelectValue placeholder={String(safeTotal < safeLimit ? safeTotal : safeLimit)} />
            </SelectTrigger>
            <SelectContent position="popper" side="bottom" align="start">
              {[25, 50, 100, 200].map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
              {safeTotal > 0 && safeTotal < safeLimit && !([25, 50, 100, 200].includes(safeTotal)) && (
                <SelectItem value={String(safeTotal)}>{safeTotal}</SelectItem>
              )}
            </SelectContent>
          </Select>
        </div>

        {/* Results + arrows */}
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span>
            {startItem}–{endItem} of {safeTotal}
          </span>
          <div className="flex items-center">
            <button
              type="button"
              onClick={handlePrevPage}
              disabled={activePage === 1}
              className={`p-1 ${
                activePage === 1
                  ? "text-muted-foreground/50 cursor-not-allowed"
                  : "text-foreground"
              }`}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={handleNextPage}
              disabled={activePage === safeTotalPages}
              className={`p-1 ${
                activePage === safeTotalPages
                  ? "text-muted-foreground/50 cursor-not-allowed"
                  : "text-foreground"
              }`}
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
