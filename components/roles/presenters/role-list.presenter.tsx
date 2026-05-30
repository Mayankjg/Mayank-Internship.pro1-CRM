"use client";

import Link from "next/link";
import { Shield, Plus, Wrench, MoreHorizontal, Pencil, Copy, ArrowLeftRight, Trash2, Sparkles, Loader2 } from "lucide-react";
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
import type { UIRole } from "@/types/role/role.ui";
import { useState } from "react";

interface Props {
  roles: UIRole[];
  loading: boolean;
  onRefresh: () => void;
  onProvision: () => void;
  onRepair: () => void;
  onClone: (role: UIRole) => void;
  onCompare: (roleId: string) => void;
  onDelete: (role: UIRole) => void;
}

export function RoleListPresenter({
  roles,
  loading,
  onRefresh,
  onProvision,
  onRepair,
  onClone,
  onCompare,
  onDelete,
}: Props) {
  const [provisioning, setProvisioning] = useState(false);

  const handleProvision = async () => {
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
          <Button variant="outline" onClick={onRepair}>
            <Wrench className="mr-2 h-4 w-4" />
            Repair System Roles
          </Button>
          <Button asChild>
            <Link href="/settings/roles/new">
              <Plus className="mr-2 h-4 w-4" />
              Create Role
            </Link>
          </Button>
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
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[280px]">Role</TableHead>
                <TableHead>Permissions</TableHead>
                <TableHead>Members</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="w-[70px]" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {roles.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-40 py-8">
                    <div className="flex flex-col items-center justify-center gap-3 text-center">
                      <Shield className="h-10 w-10 text-gray-300" />
                      <div>
                        <p className="font-medium text-gray-600">No roles found</p>
                        <p className="text-sm text-gray-500 mt-0.5">
                          Provision default roles or create a custom role to get started.
                        </p>
                      </div>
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
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                roles.map((role) => (
                  <TableRow key={role.id}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <Shield
                          className={`h-4 w-4 shrink-0 ${
                            role.isSystem ? "text-primary" : "text-gray-400"
                          }`}
                        />
                        <div>
                          <Link
                            href={`/settings/roles/${role.id}`}
                            className="font-medium text-sm hover:underline text-gray-900"
                          >
                            {role.name}
                          </Link>
                          {role.description && (
                            <p className="text-xs text-gray-500 line-clamp-1 max-w-[220px]">
                              {role.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs font-normal">
                        {role.permissions.length} permissions
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm tabular-nums">{role.memberCount}</span>
                    </TableCell>
                    <TableCell>
                      {role.isSystem ? (
                        <Badge variant="outline" className="text-xs">
                          System
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="text-xs">
                          Custom
                        </Badge>
                      )}
                    </TableCell>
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
                          <DropdownMenuItem onClick={() => onClone(role)}>
                            <Copy className="mr-2 h-4 w-4" />
                            Clone
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => onCompare(role.id)}>
                            <ArrowLeftRight className="mr-2 h-4 w-4" />
                            Compare
                          </DropdownMenuItem>
                          {!role.isSystem && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive focus:text-destructive"
                                onClick={() => onDelete(role)}
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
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
