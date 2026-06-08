"use client";

import React from "react";
import { Check, Trash2, ExternalLink } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import Pagination from "@/components/shared/pagination";
import Link from "next/link";
import type { Task } from "@/types/task";

export interface TaskTablePresenterProps {
  tasks: Task[];
  isLoading: boolean;
  onDeleteClick: (id: string) => void;
  onToggleStatus: (id: string, currentStatus: Task["status"]) => void;
  sortOrder: "asc" | "desc";
  onToggleSort: () => void;
  // Pagination props
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (items: number) => void;
}

export function TaskTablePresenter({
  tasks,
  isLoading,
  onDeleteClick,
  onToggleStatus,
  sortOrder,
  onToggleSort,
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
}: TaskTablePresenterProps) {
  
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      const day = String(date.getDate()).padStart(2, "0");
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    } catch {
      return dateString;
    }
  };

  const isOverdue = (dateString: string, status: Task["status"]) => {
    if (status === "Completed") return false;
    try {
      const date = new Date(dateString);
      const now = new Date();
      date.setHours(23, 59, 59, 999);
      return date < now;
    } catch {
      return false;
    }
  };

  return (
    <div className="bg-white border border-[#e2e6f0] overflow-hidden shadow-sm">
      <div className="data-table-container">
        <div className="overflow-x-auto w-full">
          <Table className="min-w-[1000px] w-full">
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px] text-center"></TableHead>
                <TableHead className="text-left">
                  Title
                </TableHead>
                <TableHead
                  className="text-left cursor-pointer select-none"
                  onClick={onToggleSort}
                >
                  Due Date {sortOrder === "asc" ? "↑" : "↓"}
                </TableHead>
                <TableHead className="text-center">
                  Priority
                </TableHead>
                <TableHead className="text-center">
                  Type
                </TableHead>
                <TableHead className="text-center">
                  Status
                </TableHead>
                <TableHead className="text-center">
                  Assignee
                </TableHead>
                <TableHead className="text-center">
                  Related To
                </TableHead>
                <TableHead className="w-[60px] text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading ? (
                <TaskTableSkeleton />
              ) : tasks.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="py-12 text-center text-muted-foreground">
                    No tasks found.
                  </TableCell>
                </TableRow>
              ) : (
                tasks.map((task) => {
                  const overdue = isOverdue(task.dueDate, task.status);

                  return (
                    <TableRow
                      key={task.id}
                      className="cursor-pointer"
                    >
                      {/* Status Checkbox */}
                      <TableCell className="w-[50px] text-center" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-center">
                          <Checkbox
                            checked={task.isCompleted}
                            onCheckedChange={() => onToggleStatus(task.id, task.status)}
                            aria-label="Toggle completed status"
                          />
                        </div>
                      </TableCell>

                      {/* Title */}
                      <TableCell className={`text-left font-semibold max-w-[200px] truncate ${
                        task.isCompleted ? "line-through text-slate-400" : "text-foreground"
                      }`}>
                        {task.title}
                      </TableCell>

                      {/* Due Date */}
                      <TableCell
                        className={`text-left ${
                          overdue ? "text-[#e02d4f] font-semibold" : "text-muted-foreground"
                        }`}
                      >
                        {formatDate(task.dueDate)}
                      </TableCell>

                      {/* Priority Badge */}
                      <TableCell className="text-center">
                        {task.priority === "High" ? (
                          <Badge variant="red">High</Badge>
                        ) : task.priority === "Normal" ? (
                          <Badge variant="yellow">Normal</Badge>
                        ) : (
                          <Badge variant="blue">Low</Badge>
                        )}
                      </TableCell>

                      {/* Type */}
                      <TableCell className="text-center text-muted-foreground">
                        {task.taskType}
                      </TableCell>

                      {/* Status badge */}
                      <TableCell className="text-center">
                        {task.status === "Completed" ? (
                          <Badge variant="green">Completed</Badge>
                        ) : task.status === "In Progress" ? (
                          <Badge variant="blue">In Progress</Badge>
                        ) : (
                          <Badge variant="gray">Not Started</Badge>
                        )}
                      </TableCell>

                      {/* Assignee */}
                      <TableCell className="text-center text-slate-700">
                        {task.assignedToName || "Unassigned"}
                      </TableCell>

                      {/* Related To Link */}
                      <TableCell className="text-center" onClick={(e) => e.stopPropagation()}>
                        {task.relatedToId && task.relatedToName ? (
                          <Link
                            href={
                              task.relatedToType === "lead"
                                ? `/leads/${task.relatedToId}`
                                : `/contacts/${task.relatedToId}`
                            }
                            className="inline-flex items-center gap-1 text-slate-700 hover:text-primary hover:underline transition-colors"
                          >
                            <span>{task.relatedToName}</span>
                            <ExternalLink size={12} className="text-muted-foreground" />
                          </Link>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>

                      {/* Delete Action button */}
                      <TableCell className="w-[60px] text-center" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-center">
                          <button
                            onClick={() => onDeleteClick(task.id)}
                            title="Delete Task"
                            className="action-btn text-red-500 hover:bg-red-50"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Pagination component */}
      {!isLoading && tasks.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          onPageChange={onPageChange}
          onItemsPerPageChange={onItemsPerPageChange}
        />
      )}
    </div>
  );
}

function TaskTableSkeleton() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <TableRow key={i}>
          <TableCell className="w-[50px] text-center">
            <Skeleton className="h-4 w-4 mx-auto rounded-full" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-40 text-left" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-24 text-left" />
          </TableCell>
          <TableCell className="text-center">
            <Skeleton className="h-5 w-16 mx-auto rounded-full" />
          </TableCell>
          <TableCell className="text-center">
            <Skeleton className="h-4 w-16 mx-auto" />
          </TableCell>
          <TableCell className="text-center">
            <Skeleton className="h-5 w-20 mx-auto rounded-full" />
          </TableCell>
          <TableCell className="text-center">
            <Skeleton className="h-4 w-24 mx-auto" />
          </TableCell>
          <TableCell className="text-center">
            <Skeleton className="h-4 w-24 mx-auto" />
          </TableCell>
          <TableCell className="w-[60px] text-center">
            <Skeleton className="h-8 w-8 mx-auto rounded-md" />
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}