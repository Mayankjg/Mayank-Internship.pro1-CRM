"use client";

import React from "react";
import { Trash2, ExternalLink, Edit2, CheckSquare } from "lucide-react";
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
import { EmptyState, NoResultsState } from "@/components/shared/empty-state";
import Link from "next/link";
import type { TaskData } from "@/types/task";

export interface TaskTablePresenterProps {
  tasks: TaskData[];
  isLoading: boolean;
  searchQuery?: string;
  onDeleteClick?: (id: string) => void;
  onEditClick?: (task: TaskData) => void;
  onToggleStatus?: (id: string) => void;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (items: number) => void;
  teamMembers?: { id: string; name: string }[];
  onAssignTask?: (taskId: string, assignedToId: string | undefined) => void;
  onAddClick?: () => void;
}

export function TaskTablePresenter({
  tasks,
  isLoading,
  searchQuery = "",
  onDeleteClick,
  onEditClick,
  onToggleStatus,
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  onAddClick,
}: TaskTablePresenterProps) {
  const showStatusToggle = Boolean(onToggleStatus);
  const showActions = Boolean(onEditClick || onDeleteClick);

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "-";
    try {
      const date  = new Date(dateString);
      const day   = String(date.getDate()).padStart(2, "0");
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const year  = date.getFullYear();
      return `${day}/${month}/${year}`;
    } catch {
      return dateString;
    }
  };

  const isOverdue = (dateString: string | null, status: TaskData["status"]) => {
    if (!dateString || status === "completed") return false;
    try {
      const date = new Date(dateString);
      date.setHours(23, 59, 59, 999);
      return date < new Date();
    } catch {
      return false;
    }
  };

  if (!isLoading && tasks.length === 0 && !searchQuery) {
    return (
      <EmptyState
        icon={CheckSquare}
        title="No tasks yet"
        description="Stay organized by creating tasks for your leads. Set due dates, priorities, and assign team members to track your workflow."
        actionLabel={onAddClick ? "Create first task" : undefined}
        onAction={onAddClick}
      />
    );
  }

  if (!isLoading && tasks.length === 0 && searchQuery) {
    return <NoResultsState searchQuery={searchQuery} entityName="tasks" />;
  }

  return (
    <div className="bg-white border border-[#e2e6f0] overflow-hidden shadow-sm">
      <div className="data-table-container">
        <div className="overflow-x-auto w-full">
          <Table className="min-w-[1000px] w-full">
            <TableHeader>
              <TableRow>
                {showStatusToggle && <TableHead className="w-[50px] text-center" />}
                <TableHead className="text-left">Title</TableHead>
                <TableHead className="text-left">Due Date</TableHead>
                <TableHead className="text-center">Priority</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-center">Assignee</TableHead>
                <TableHead className="text-center">Person</TableHead>
                {showActions && <TableHead className="w-[80px] text-center">Actions</TableHead>}
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading ? (
                <TaskTableSkeleton showStatusToggle={showStatusToggle} showActions={showActions} />
              ) : (
                tasks.map((task) => {
                  const overdue    = isOverdue(task.due_at, task.status);
                  const isComplete = task.status === "completed";

                  return (
                    <TableRow key={task.id} className="cursor-pointer">
                      {showStatusToggle && (
                        <TableCell
                          className="w-[50px] text-center"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center justify-center">
                            <Checkbox
                              checked={isComplete}
                              onCheckedChange={() => onToggleStatus?.(task.id)}
                              aria-label="Toggle completed status"
                            />
                          </div>
                        </TableCell>
                      )}

                      <TableCell
                        className={`text-left font-semibold max-w-[200px] truncate ${
                          isComplete ? "line-through text-slate-400" : "text-foreground"
                        }`}
                      >
                        {task.title}
                      </TableCell>

                      <TableCell
                        className={`text-left ${
                          overdue ? "text-[#e02d4f] font-semibold" : "text-muted-foreground"
                        }`}
                      >
                        {formatDate(task.due_at)}
                      </TableCell>

                      <TableCell className="text-center">
                        {task.priority === "high" ? (
                          <Badge variant="red">High</Badge>
                        ) : task.priority === "medium" ? (
                          <Badge variant="yellow">Medium</Badge>
                        ) : (
                          <Badge variant="blue">Low</Badge>
                        )}
                      </TableCell>

                      <TableCell className="text-center">
                        {isComplete ? (
                          <Badge variant="green">Completed</Badge>
                        ) : (
                          <Badge variant="gray">Pending</Badge>
                        )}
                      </TableCell>

                      <TableCell className="text-center text-slate-700">
                        {task.assigned_to_name || "Unassigned"}
                      </TableCell>

                      <TableCell
                        className="text-center"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {task.lead_id && (task.contact_name || task.lead_title) ? (
                          <Link
                            href={`/leads/${task.lead_id}`}
                            className="inline-flex items-center gap-1 text-slate-700 hover:text-primary hover:underline transition-colors"
                          >
                            <span>{task.contact_name || task.lead_title}</span>
                            <ExternalLink size={12} className="text-muted-foreground" />
                          </Link>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>

                      {showActions && (
                        <TableCell
                          className="w-[80px] text-center"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center justify-center gap-1">
                            {onEditClick && (
                              <button
                                onClick={() => onEditClick(task)}
                                title="Edit Task"
                                className="action-btn text-blue-500 hover:bg-blue-50"
                              >
                                <Edit2 size={15} />
                              </button>
                            )}
                            {onDeleteClick && (
                              <button
                                onClick={() => onDeleteClick(task.id)}
                                title="Delete Task"
                                className="action-btn text-red-500 hover:bg-red-50"
                              >
                                <Trash2 size={15} />
                              </button>
                            )}
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>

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

function TaskTableSkeleton({
  showStatusToggle,
  showActions,
}: {
  showStatusToggle: boolean;
  showActions: boolean;
}) {
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <TableRow key={i}>
          {showStatusToggle && (
            <TableCell className="w-[50px] text-center">
              <Skeleton className="h-4 w-4 mx-auto rounded-full" />
            </TableCell>
          )}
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
            <Skeleton className="h-5 w-20 mx-auto rounded-full" />
          </TableCell>
          <TableCell className="text-center">
            <Skeleton className="h-4 w-24 mx-auto" />
          </TableCell>
          <TableCell className="text-center">
            <Skeleton className="h-4 w-24 mx-auto" />
          </TableCell>
          {showActions && (
            <TableCell className="w-[60px] text-center">
              <Skeleton className="h-8 w-8 mx-auto rounded-md" />
            </TableCell>
          )}
        </TableRow>
      ))}
    </>
  );
}
