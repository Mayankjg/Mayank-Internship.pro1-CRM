"use client";

import { TableCell, TableRow } from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge, badgeVariants } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { MoreHorizontal, Pencil, Ban, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export interface TeamRowPresenterProps {
  member: any;
  onEdit: (member: any) => void;
  onSuspend: (memberId: number) => void;
}

export function TeamRowPresenter({ member, onEdit, onSuspend }: TeamRowPresenterProps) {
  const initials =
    (member.firstName?.charAt(0) ?? "") + (member.lastName?.charAt(0) ?? "");

  const truncateText = (text: string, limit: number = 20) => {
    if (!text) return "—";

    return text.length > limit
      ? `${text.slice(0, limit)}...`
      : text;
  };

  const statusVariant =
    member.status === "Active"
      ? "active"
      : member.status === "Suspended"
        ? "orange"
        : member.status === "Inactive"
          ? "inactive"
          : "gray";

  return (
    <TableRow>

      {/* Member */}
      <TableCell className="text-left min-w-[280px]">
        <div className="flex items-center gap-3">

          <div className="flex h-10 w-10 min-w-[40px] items-center justify-center rounded-full bg-secondary text-xs-minus font-semibold uppercase text-secondary-foreground">
            {initials}
          </div>

          <div className="flex flex-col min-w-0">

            <TooltipProvider>
              <Tooltip>

                <TooltipTrigger asChild>
                  <span className="text-xs-plus font-semibold text-primary-dark truncate block max-w-[180px] cursor-help">
                    {truncateText(
                      `${member.firstName} ${member.lastName}`,
                      20
                    )}
                  </span>
                </TooltipTrigger>

                <TooltipContent
                  side="top"
                  align="start"
                  className="max-w-[250px] break-all whitespace-pre-wrap"
                >
                  <p>
                    {member.firstName} {member.lastName}
                  </p>
                </TooltipContent>

              </Tooltip>
            </TooltipProvider>

            <span className="text-2xs text-label mt-0.5 truncate">
              {member.email}
            </span>

          </div>
        </div>
      </TableCell>

      {/* Role */}
      <TableCell className="text-left min-w-[120px]">
        <Badge variant="blue">{member.role}</Badge>
      </TableCell>

      {/* Department */}
     <TableCell className="text-left text-xs-plus text-primary-dark min-w-[160px]">

  <TooltipProvider>
    <Tooltip>

      <TooltipTrigger asChild>
        <span className="truncate block max-w-[270px] lg:max-w-[320px] cursor-help">
          {truncateText(member.department || "—", 35)}
        </span>
      </TooltipTrigger>

      <TooltipContent
        side="top"
        align="center"
        className="max-w-[250px] break-all whitespace-pre-wrap"
      >
        <p>{member.department || "—"}</p>
      </TooltipContent>

    </Tooltip>
  </TooltipProvider>

</TableCell>

      {/* Manager */}
      <TableCell className="text-left text-xs-plus text-primary-dark min-w-[170px]">
        {member.manager || "No manager"}
      </TableCell>

      {/* Phone */}
      <TableCell className="text-left text-xs-plus text-primary-dark min-w-[140px]">
        {member.phone || "—"}
      </TableCell>

      {/* Status */}
      <TableCell className="text-left min-w-[120px]">
        <Badge variant={statusVariant}>{member.status}</Badge>
      </TableCell>

      {/* Joined */}
      <TableCell className="text-left min-w-[140px]">
        <span className="text-xs-plus text-primary-dark">
          {member.joined}
        </span>
      </TableCell>

      {/* Actions */}
      <TableCell className="w-[70px] text-center">
        <DropdownMenu>

          <DropdownMenuTrigger asChild>
            <button
              className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-gray-100 transition-colors"
              aria-label="Member actions"
            >
              <MoreHorizontal className="h-4 w-4 text-label" />
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            className="w-[190px] rounded-xl border border-border bg-popover p-1 shadow-xl"
          >
            <DropdownMenuLabel className="px-2 py-1 text-2xs text-label uppercase tracking-wide">
              Actions
            </DropdownMenuLabel>

            <DropdownMenuItem
              onClick={() => onEdit(member)}
              className="h-10 cursor-pointer rounded-lg text-xs-plus text-primary-dark"
            >
              <Pencil className="mr-2 h-4 w-4" />
              Edit Details
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() => onSuspend(member.id)}
              className={cn(
                "h-10 cursor-pointer rounded-lg text-xs-plus",
                member.status === "Active"
                  ? "text-danger focus:text-danger"
                  : "text-success focus:text-success"
              )}
            >
              {member.status === "Active" ? (
                <>
                  <Ban className="mr-2 h-4 w-4" />
                  Suspend
                </>
              ) : (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Reactivate
                </>
              )}
            </DropdownMenuItem>

          </DropdownMenuContent>

        </DropdownMenu>
      </TableCell>

    </TableRow>
  );
}