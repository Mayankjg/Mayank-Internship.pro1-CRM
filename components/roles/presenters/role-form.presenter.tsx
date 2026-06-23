"use client";

import Link from "next/link";
import { ArrowLeft, Save, Loader2, Shield, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { PermissionEditorPresenter } from "./permission-editor.presenter";
import type { PermissionGroupData } from "@/types";

interface Props {
  // Form state
  name: string;
  description: string;
  isSystem: boolean;
  isEdit: boolean;
  
  // Permission state
  groups: PermissionGroupData[];
  selected: Set<string>;
  permissionCount: number;
  
  // Loading states
  loading: boolean;
  saving: boolean;
  dirty: boolean;
  canWrite: boolean;
  nameError?: string | null;
  
  // Callbacks
  onNameChange: (name: string) => void;
  onDescriptionChange: (description: string) => void;
  onPermissionsChange: (next: Set<string>) => void;
  onSave: () => void;
}

export function RoleFormPresenter({
  name,
  description,
  isSystem,
  isEdit,
  groups,
  selected,
  permissionCount,
  loading,
  saving,
  dirty,
  canWrite,
  nameError,
  onNameChange,
  onDescriptionChange,
  onPermissionsChange,
  onSave,
}: Props) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/settings/roles">
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {isEdit ? (canWrite ? "Edit Role" : "View Role") : "Create Role"}
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {isEdit
                ? canWrite ? "Modify role details and permissions" : "Review role details and permissions"
                : "Define a new role with custom permissions"}
            </p>
          </div>
        </div>
        {canWrite && (
          <Button
            onClick={onSave}
            disabled={saving || loading || !dirty || name.trim().length < 1}
          >
          {saving ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
            {isEdit ? "Save Changes" : "Save Role"}
          </Button>
        )}
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Role Details Card */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Shield className="size-4" />
              Role Details
            </CardTitle>
            <CardDescription>Basic information about this role.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="role-name">Name</Label>
              <Input
                id="role-name"
                placeholder="e.g. Account Manager"
                value={name}
                onChange={(e) => onNameChange(e.target.value)}
                disabled={loading || !canWrite || (isEdit && isSystem)}
                aria-invalid={!!nameError}
                aria-describedby={nameError ? "role-name-error" : undefined}
                className={nameError ? "border-destructive focus-visible:ring-destructive/30" : undefined}
              />
              {nameError && (
                <p id="role-name-error" className="text-xs font-medium text-destructive">
                  {nameError}
                </p>
              )}
              {isEdit && isSystem && (
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Lock className="size-3" />
                  System roles cannot be renamed
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="role-desc">Description</Label>
              <Input
                id="role-desc"
                placeholder="What can this role do?"
                value={description}
                onChange={(e) => onDescriptionChange(e.target.value)}
                disabled={loading || !canWrite}
              />
            </div>
            {isEdit && (
              <>
                <Separator />
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Type</span>
                  {isSystem ? (
                    <Badge variant="outline">System</Badge>
                  ) : (
                    <Badge variant="secondary">Custom</Badge>
                  )}
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Permissions</span>
                  <span className="tabular-nums font-medium">{permissionCount}</span>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Permissions Card */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Permissions</CardTitle>
            <CardDescription>
              Select which actions this role can perform. Click info icons for
              details.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PermissionEditorPresenter
              groups={groups}
              selected={selected}
              onChange={onPermissionsChange}
              loading={loading}
              disabled={saving || !canWrite}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
