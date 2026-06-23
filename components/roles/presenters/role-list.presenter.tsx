"use client";

import Link from "next/link";
import { Shield, Plus, MoreHorizontal, Pencil, Trash2, Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { RoleListItem } from "@/types";

interface Props {
  roles: RoleListItem[];
  loading: boolean;
  onProvision?: () => void;
  onDelete?: (role: RoleListItem) => void;
}

import { useState } from "react";

export function RoleListPresenter({
  roles,
  loading,
  onProvision,
  onDelete,
}: Props) {
  const [provisioning, setProvisioning] = useState(false);
  const showActions = Boolean(onDelete);

  const handleProvision = async () => {
    if (!onProvision) return;
    setProvisioning(true);
    await onProvision();
    setProvisioning(false);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
              Roles & Permissions
            </h1>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            Manage roles, permissions, and access control for your organization.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onProvision && (
            <Button asChild>
              <Link href="/settings/roles/new">
                <Plus className="mr-2 h-4 w-4" />
                Create Role
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="border rounded-lg">
          <div className="p-4 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        </div>
      ) : (
        <div className="data-table-container">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[300px] text-center">Role</TableHead>
                <TableHead className="text-center">Permissions</TableHead>
                <TableHead className="text-center">Type</TableHead>
                {showActions && <TableHead className="w-[70px]" />}
              </TableRow>
            </TableHeader>
            <TableBody>
              {roles.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={showActions ? 4 : 3} className="h-40 py-8">
                    <div className="flex flex-col items-center justify-center gap-3 text-center">
                      <Shield className="h-10 w-10 text-gray-300" />
                      <div>
                        <p className="font-medium text-gray-600">No roles found</p>
                        <p className="text-sm text-gray-500 mt-0.5">
                          Provision default roles or create a custom role to get started.
                        </p>
                      </div>
                      {onProvision && (
                        <div className="flex gap-2">
                          <Button onClick={handleProvision} disabled={provisioning}>
                            {provisioning ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : (
                            <Sparkles className="mr-2 h-4 w-4" />
                          )}
                            Provision Default Roles
                          </Button>
                          <Button variant="outline" asChild>
                            <Link href="/settings/roles/new">Create Custom Role</Link>
                          </Button>
                        </div>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                roles.map((role) => (
                  <TableRow key={role.id}>
                    <TableCell className="w-[260px] max-w-[260px]">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="flex h-9 w-9 min-h-9 min-w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                          <Shield className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1 text-left">
                          <Link
                            href={`/settings/roles/${role.id}`}
                            className="block truncate text-sm font-semibold text-foreground hover:underline"
                          >
                            {role.name}
                          </Link>
                          {role.description && (
                            <p className="truncate text-sm text-muted-foreground">
                              {role.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs font-normal">
                        {role.permission_count} permissions
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs">
                        Custom
                      </Badge>
                    </TableCell>
                    {onDelete && (
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/settings/roles/${role.id}`}>
                              <Pencil className="mr-2 h-4 w-4" />
                              Edit
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={() => onDelete(role)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
