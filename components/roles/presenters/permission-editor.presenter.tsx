"use client";

import { useState, useMemo, useCallback, memo, useRef } from "react";
import {
  ChevronDown,
  ChevronRight,
  CheckSquare,
  Square,
  Info,
  ShieldAlert,
  Search,
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { PermissionGroupData, PermissionMeta } from "@/types/role/role.api";

// Fallback hints for backward compat when backend hasn't sent metadata yet
const PERMISSION_HINTS: Record<string, string> = {
  "users:view": "View team members",
  "users:create": "Invite new members",
  "users:update": "Update member status or details",
  "users:delete": "Remove members from org",
  "roles:manage": "Create, edit, and assign roles (Admin-level)",
  "team:view": "View team roster",
  "team:manage": "Manage team structure and invitations",
  "leads:view": "View leads (own or org-wide based on leads:manage)",
  "leads:create": "Create new leads",
  "leads:update": "Edit lead data",
  "leads:delete": "Delete leads",
  "leads:delete_own": "Delete own leads",
  "leads:delete_team": "Delete subordinate leads",
  "leads:delete_any": "Delete any lead (admin override)",
  "leads:permanent_delete": "Permanently erase leads",
  "leads:manage": "Org-wide visibility, assign, convert leads",
  "leads:import": "Bulk import via CSV/XLSX",
  "leads:export": "Export leads to CSV",
  "leads:view-activity": "View lead activity timeline & audit trail",
  "deals:view": "View deals (own or org-wide based on deals:manage)",
  "deals:create": "Create new deals",
  "deals:update": "Edit deal data",
  "deals:delete": "Delete deals",
  "deals:delete_own": "Delete own deals",
  "deals:delete_team": "Delete subordinate deals",
  "deals:delete_any": "Delete any deal (admin override)",
  "deals:permanent_delete": "Permanently erase deals",
  "deals:manage": "Org-wide deal visibility, manage pipeline",
  "contacts:view": "View contact records",
  "contacts:create": "Create new contacts",
  "contacts:update": "Edit contact data",
  "contacts:delete": "Delete contacts",
  "contacts:delete_own": "Delete own contacts",
  "contacts:delete_team": "Delete subordinate contacts",
  "contacts:delete_any": "Delete any contact (admin override)",
  "contacts:permanent_delete": "Permanently erase contacts",
  "contacts:export": "Export contacts to CSV",
  "contacts:export_team": "Export subordinate contacts",
  "contacts:bulk_delete": "Bulk delete multiple contacts",
  "contacts:manage": "Full org-wide contact visibility",
  "dashboard:view": "View personal dashboard",
  "dashboard:manage": "View org-wide / team dashboard",
  "activities:view": "View activity feed",
  "activities:create": "Log calls, meetings, emails",
  "commissions:view": "View own commissions",
  "commissions:manage": "View all commissions, approve, delete",
  "settings:view": "View org settings",
  "settings:manage": "Edit org settings",
  "calls:view": "View call logs",
  "calls:create": "Initiate outbound calls",
  "calls:update": "Update call notes, sync status",
  "calls:delete": "Delete call logs",
  "products:manage": "Manage products catalog",
  "categories:manage": "Manage product categories",
  "reminders:view": "View reminders",
  "reminders:create": "Create reminders",
  "reminders:update": "Edit reminders",
  "reminders:delete": "Delete reminders",
  "reminders:complete": "Mark reminders done",
  "reminders:assign": "Assign reminders to others",
  "reminders:manage": "View all org reminders",
  "tasks:view": "View tasks (own or org-wide based on tasks:manage)",
  "tasks:create": "Create tasks",
  "tasks:update": "Edit or complete tasks",
  "tasks:delete": "Delete tasks",
  "tasks:assign": "Assign tasks to others",
  "tasks:manage": "View all org tasks",
  "automations:view": "View automation rules",
  "automations:manage": "Create and manage automations",
  "audit:view": "View audit logs",
  "api-keys:manage": "Create and revoke API keys",
  "notifications:view": "View notifications",
  "tags:view": "View tags",
  "tags:manage": "Create, edit, delete tags",
  "lists:view": "View saved lists",
  "lists:create": "Create saved lists",
  "lists:manage": "Manage all organization lists",
  "admin:manage": "Platform admin: activity log, system health",
};

interface Props {
  groups: PermissionGroupData[];
  selected: Set<string>;
  onChange: (next: Set<string>) => void;
  disabled?: boolean;
  loading?: boolean;
}

export function PermissionEditorPresenter({
  groups,
  selected,
  onChange,
  disabled,
  loading,
}: Props) {
  const [search, setSearch] = useState("");
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(
    () => new Set(groups.map((g) => g.key))
  );

  const selectedRef = useRef(selected);
  const onChangeRef = useRef(onChange);
  selectedRef.current = selected;
  onChangeRef.current = onChange;

  // Build a flat meta lookup from grouped metadata
  const metaMap = useMemo(() => {
    const map = new Map<string, PermissionMeta>();
    for (const g of groups) {
      for (const m of g.permissionMeta ?? []) {
        map.set(m.key, m);
      }
    }
    return map;
  }, [groups]);

  const filteredGroups = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((g) => {
        const matchingPerms = g.permissions.filter((p) => {
          const meta = metaMap.get(p);
          const label = meta?.label ?? formatPermissionLabel(p);
          const desc = meta?.description ?? PERMISSION_HINTS[p] ?? "";
          return (
            p.toLowerCase().includes(q) ||
            label.toLowerCase().includes(q) ||
            desc.toLowerCase().includes(q)
          );
        });
        return { ...g, permissions: matchingPerms };
      })
      .filter((g) => g.permissions.length > 0);
  }, [groups, search, metaMap]);

  const toggleGroup = useCallback((key: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const togglePermission = useCallback(
    (key: string) => {
      if (disabled) return;
      const next = new Set(selectedRef.current);
      const meta = metaMap.get(key);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
        // Auto-enable implied and dependency permissions
        const deps = meta?.dependsOn ?? [];
        const implies = meta?.implies ?? [];
        for (const dep of [...deps, ...implies]) {
          next.add(dep);
        }
      }
      onChangeRef.current(next);
    },
    [disabled, metaMap]
  );

  const toggleAll = useCallback(
    (group: PermissionGroupData) => {
      if (disabled) return;
      const next = new Set(selectedRef.current);
      const allSelected = group.permissions.every((p) => next.has(p));
      if (allSelected) {
        group.permissions.forEach((p) => next.delete(p));
      } else {
        group.permissions.forEach((p) => {
          next.add(p);
          const meta = metaMap.get(p);
          const deps = meta?.dependsOn ?? [];
          const implies = meta?.implies ?? [];
          for (const dep of [...deps, ...implies]) {
            next.add(dep);
          }
        });
      }
      onChangeRef.current(next);
    },
    [disabled, metaMap]
  );

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <TooltipProvider delayDuration={200}>
      <div className="space-y-3">
        {/* Search bar */}
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search permissions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Dangerous permissions legend */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <ShieldAlert className="size-3.5 text-amber-600" />
          <span>
            Highlighted permissions are high-risk and may expose customer data or
            affect system behavior.
          </span>
        </div>

        <div className="space-y-2">
          {filteredGroups.map((group) => {
            const expanded = expandedGroups.has(group.key);
            const selectedCount = group.permissions.filter((p) =>
              selected.has(p)
            ).length;
            const allSelected =
              group.permissions.length > 0 &&
              selectedCount === group.permissions.length;

            return (
              <div key={group.key} className="border rounded-lg overflow-hidden">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => toggleGroup(group.key)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggleGroup(group.key);
                    }
                  }}
                  className={cn(
                    "flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-muted/50 cursor-pointer",
                    expanded && "border-b"
                  )}
                >
                  <div className="flex items-center gap-3">
                    {expanded ? (
                      <ChevronDown className="size-4 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="size-4 text-muted-foreground" />
                    )}
                    <span className="font-medium text-sm">{group.label}</span>
                    <Badge variant="secondary" className="text-xs font-normal">
                      {selectedCount}/{group.permissions.length}
                    </Badge>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleAll(group);
                    }}
                    disabled={disabled}
                    className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                  >
                    {allSelected ? (
                      <CheckSquare className="size-3.5" />
                    ) : (
                      <Square className="size-3.5" />
                    )}
                    {allSelected ? "Deselect all" : "Select all"}
                  </button>
                </div>
                {expanded && (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                      columnGap: "24px",
                      rowGap: "4px",
                      padding: "12px 16px",
                    }}
                  >
                    {group.permissions.map((perm) => {
                      const meta = metaMap.get(perm);
                      return (
                        <PermissionRow
                          key={perm}
                          permKey={perm}
                          meta={meta}
                          checked={selected.has(perm)}
                          disabled={!!disabled}
                          onToggle={togglePermission}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
          {filteredGroups.length === 0 && (
            <div className="text-sm text-muted-foreground text-center py-8">
              No permissions match your search.
            </div>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}

// Memoized row: only re-renders when its own `checked` or `disabled` changes.
const PermissionRow = memo(function PermissionRow({
  permKey,
  meta,
  checked,
  disabled,
  onToggle,
}: {
  permKey: string;
  meta?: PermissionMeta;
  checked: boolean;
  disabled: boolean;
  onToggle: (key: string) => void;
}) {
  const label = meta?.label ?? formatPermissionLabel(permKey);
  const hint = meta?.description ?? PERMISSION_HINTS[permKey];
  const isDangerous = meta?.dangerous ?? false;
  const dependsOn = meta?.dependsOn ?? [];

  return (
    <label
      className={cn(
        "flex items-center gap-2.5 rounded-md px-2 py-1.5 cursor-pointer transition-colors hover:bg-muted/50",
        disabled && "opacity-50 cursor-not-allowed",
        isDangerous && "bg-amber-50/50 hover:bg-amber-50"
      )}
    >
      <Checkbox
        checked={checked}
        onCheckedChange={() => onToggle(permKey)}
        disabled={disabled}
      />
      <span
        className={cn(
          "text-sm select-none flex-1",
          isDangerous && "text-amber-900"
        )}
      >
        {label}
      </span>
      {isDangerous && (
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="text-amber-600 cursor-help">
              <ShieldAlert className="size-3.5" />
            </span>
          </TooltipTrigger>
          <TooltipContent
            side="right"
            className="max-w-[220px] text-xs bg-amber-50 text-amber-900 border-amber-200"
          >
            High-risk permission.{" "}
            {hint ??
              "This action may expose customer data or affect system behavior."}
          </TooltipContent>
        </Tooltip>
      )}
      {!isDangerous && hint && (
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="text-muted-foreground/60 hover:text-muted-foreground cursor-help">
              <Info className="size-3.5" />
            </span>
          </TooltipTrigger>
          <TooltipContent side="right" className="max-w-[220px] text-xs">
            {hint}
            {dependsOn.length > 0 && (
              <div className="mt-1 text-muted-foreground">
                Requires: {dependsOn.map(formatPermissionLabel).join(", ")}
              </div>
            )}
          </TooltipContent>
        </Tooltip>
      )}
    </label>
  );
});

function formatPermissionLabel(key: string): string {
  const parts = key.split(":");
  if (parts.length < 2) return key;
  return parts[1]
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function usePermissionSet(initial: string[] = []) {
  const [selected, setSelected] = useState<Set<string>>(() => new Set(initial));

  const reset = useCallback((perms: string[]) => {
    setSelected(new Set(perms));
  }, []);

  const asArray = useMemo(() => [...selected], [selected]);

  return { selected, setSelected, reset, asArray };
}
