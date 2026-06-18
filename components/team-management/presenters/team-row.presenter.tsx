"use client";

import type { ReactNode } from "react";
import { TableCell, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { UIMember } from "@/types";

interface TeamRowPresenterProps {
  member: UIMember;
  children?: ReactNode;
}

export function TeamRowPresenter({ member, children }: TeamRowPresenterProps) {
  const initials = member.user.name
    .split(" ")
    .map((n) => n.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const statusVariant = member.team_is_active ? "active" : "inactive";
  const statusLabel   = member.team_is_active ? "Active" : "Inactive";

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  return (
    <TableRow className="hover:bg-muted/40">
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
                  <span className="block max-w-[180px] cursor-help truncate text-sm font-medium text-foreground">
                    {member.user.name}
                  </span>
                </TooltipTrigger>
                <TooltipContent side="top" align="start">
                  <p>{member.user.name}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <span className="mt-0.5 truncate text-xs text-muted-foreground">
              {member.user.email}
            </span>
          </div>
        </div>
      </TableCell>

      {/* Role */}
      <TableCell className="text-left min-w-[120px]">
        <Badge variant={member.role.name === "admin" ? "purple" : "blue"}>
          {member.role.name}
        </Badge>
      </TableCell>

      {/* Phone */}
      <TableCell className="text-left text-sm text-muted-foreground min-w-[140px]">
        {member.user.phone || "—"}
      </TableCell>

      {/* Status */}
      <TableCell className="text-left min-w-[120px]">
        <Badge variant={statusVariant}>{statusLabel}</Badge>
      </TableCell>

      {/* Joined */}
      <TableCell className="text-left min-w-[140px]">
        <span className="text-sm text-muted-foreground">
          {formatDate(member.joined_at)}
        </span>
      </TableCell>

      {children}
    </TableRow>
  );
}
