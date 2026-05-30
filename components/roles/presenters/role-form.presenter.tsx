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
import type { PermissionGroupData } from "@/types/role/role.api";

// Preset keys matching backend SYSTEM_ROLES (persona-based, CRM-style)
const PRESETS: { name: string; keys: string[] }[] = [
  {
    name: "Admin",
    keys: [
      "users:view", "users:create", "users:update", "users:delete", "roles:manage", "team:view", "team:manage",
      "leads:view", "leads:create", "leads:update", "leads:delete", "leads:delete_own", "leads:delete_team", "leads:delete_any", "leads:permanent_delete", "leads:manage", "leads:import", "leads:export", "leads:view-activity",
      "deals:view", "deals:create", "deals:update", "deals:delete", "deals:delete_own", "deals:delete_team", "deals:delete_any", "deals:permanent_delete", "deals:manage",
      "contacts:view", "contacts:create", "contacts:update", "contacts:delete", "contacts:delete_own", "contacts:delete_team", "contacts:delete_any", "contacts:permanent_delete", "contacts:export", "contacts:export_team", "contacts:bulk_delete", "contacts:manage",
      "dashboard:view", "dashboard:manage", "activities:view", "activities:create",
      "commissions:view", "commissions:manage", "settings:view", "settings:manage",
      "calls:view", "calls:create", "calls:update", "calls:delete",
      "products:manage", "categories:manage",
      "reminders:view", "reminders:create", "reminders:update", "reminders:delete", "reminders:complete", "reminders:assign", "reminders:manage",
      "tasks:view", "tasks:create", "tasks:update", "tasks:delete", "tasks:assign", "tasks:manage",
      "automations:view", "automations:manage", "audit:view", "api-keys:manage", "notifications:view",
      "tags:view", "tags:manage", "lists:view", "lists:create", "lists:manage", "admin:manage",
    ],
  },
  {
    name: "Manager",
    keys: [
      "users:view", "users:create", "users:update", "team:view",
      "leads:view", "leads:create", "leads:update", "leads:delete", "leads:delete_team", "leads:manage", "leads:import", "leads:export", "leads:view-activity",
      "deals:view", "deals:create", "deals:update", "deals:delete", "deals:delete_team", "deals:manage",
      "contacts:view", "contacts:create", "contacts:update", "contacts:delete", "contacts:delete_team", "contacts:export", "contacts:export_team",
      "dashboard:view", "dashboard:manage", "activities:view", "activities:create",
      "commissions:view", "settings:view", "calls:view", "calls:create", "calls:update",
      "products:manage", "categories:manage",
      "reminders:view", "reminders:create", "reminders:update", "reminders:delete", "reminders:complete", "reminders:assign", "reminders:manage",
      "tasks:view", "tasks:create", "tasks:update", "tasks:assign", "tasks:manage",
      "automations:view", "notifications:view", "tags:view", "lists:view", "lists:create", "lists:manage",
    ],
  },
  {
    name: "Sales",
    keys: [
      "leads:view", "leads:create", "leads:update", "leads:delete", "leads:delete_own",
      "deals:view", "deals:update", "deals:delete", "deals:delete_own",
      "contacts:view", "contacts:create", "contacts:update", "contacts:delete", "contacts:delete_own",
      "dashboard:view", "commissions:view", "activities:view", "activities:create",
      "calls:view", "calls:create", "reminders:view", "reminders:create", "reminders:complete",
      "tasks:view", "tasks:create", "tasks:update", "notifications:view", "tags:view", "lists:view", "lists:create",
    ],
  },
];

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
  
  // Callbacks
  onNameChange: (name: string) => void;
  onDescriptionChange: (description: string) => void;
  onPermissionsChange: (next: Set<string>) => void;
  onApplyPreset: (keys: string[]) => void;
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
  onNameChange,
  onDescriptionChange,
  onPermissionsChange,
  onApplyPreset,
  onSave,
}: Props) {
  const allKeys = groups.flatMap((g) => g.permissions);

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
              {isEdit ? "Edit Role" : "Create Role"}
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {isEdit
                ? "Modify role details and permissions"
                : "Define a new role with custom permissions"}
            </p>
          </div>
        </div>
        <Button
          onClick={onSave}
          disabled={saving || loading || !dirty || name.trim().length < 2}
        >
          {saving ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          {isEdit ? "Save Changes" : "Create Role"}
        </Button>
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
                disabled={loading || (isEdit && isSystem)}
              />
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
                disabled={loading}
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
              details. Apply a preset to start quickly.
            </CardDescription>
            {!loading && groups.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {PRESETS.map((p) => (
                  <Button
                    key={p.name}
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={saving}
                    onClick={() => {
                      const valid = p.keys.filter((k) => allKeys.includes(k));
                      onApplyPreset(valid);
                    }}
                  >
                    Apply {p.name}
                  </Button>
                ))}
              </div>
            )}
          </CardHeader>
          <CardContent>
            <PermissionEditorPresenter
              groups={groups}
              selected={selected}
              onChange={onPermissionsChange}
              loading={loading}
              disabled={saving}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
