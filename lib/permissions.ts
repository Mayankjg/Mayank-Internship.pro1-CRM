import type { LucideIcon } from "lucide-react";

export type PermissionKey = `${string}:${string}`;

export type PermissionRequirement = PermissionKey | PermissionKey[];
export type PermissionModule =
  | "activities"
  | "categories"
  | "contacts"
  | "deals"
  | "leads"
  | "products"
  | "reminders"
  | "roles"
  | "tags"
  | "tasks"
  | "team"
  | "org";

export interface ModuleCapabilities {
  read: boolean;
  write: boolean;
  delete: boolean;
  create: boolean;
  update: boolean;
  assign: boolean;
  transfer: boolean;
  changeStage: boolean;
  manageTags: boolean;
  setFollowUp: boolean;
  mutateKanban: boolean;
  bulkWrite: boolean;
  bulkDelete: boolean;
}

export type PermissionedNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  requiredPermissions?: PermissionRequirement;
};

export type PermissionedNavSection = {
  label: string;
  items: PermissionedNavItem[];
};

export const ADMIN_ORG_ROLES = new Set(["owner"]);

export function hasAnyPermission(
  permissionKeys: Set<string>,
  requiredPermissions?: PermissionRequirement,
  hasFullAccess = false
): boolean {
  if (hasFullAccess || !requiredPermissions) return true;

  const required = Array.isArray(requiredPermissions)
    ? requiredPermissions
    : [requiredPermissions];

  return required.some((permission) => permissionKeys.has(permission));
}

export function filterPermissionedItems<T extends { requiredPermissions?: PermissionRequirement }>(
  items: T[],
  permissionKeys: Set<string>,
  hasFullAccess = false
): T[] {
  return items.filter((item) =>
    hasAnyPermission(permissionKeys, item.requiredPermissions, hasFullAccess)
  );
}


export function getModuleCapabilities(
  module: PermissionModule,
  permissionKeys: Set<string>,
  hasFullAccess = false
): ModuleCapabilities {
  const can = (action: "read" | "write" | "delete") =>
    hasAnyPermission(permissionKeys, `${module}:${action}`, hasFullAccess);

  const read = can("read");
  const write = can("write");
  const deletePermission = can("delete");

  return {
    read,
    write,
    delete: deletePermission,
    create: write,
    update: write,
    assign: write,
    transfer: write,
    changeStage: write,
    manageTags: write,
    setFollowUp: write,
    mutateKanban: write,
    bulkWrite: write,
    bulkDelete: deletePermission,
  };
}
export function filterPermissionedSections<
  Item extends { requiredPermissions?: PermissionRequirement },
  Section extends { label: string; items: Item[] }
>(
  sections: Section[],
  permissionKeys: Set<string>,
  hasFullAccess = false
): Section[] {
  return sections
    .map((section) => ({
      ...section,
      items: filterPermissionedItems(section.items, permissionKeys, hasFullAccess),
    }))
    .filter((section) => section.items.length > 0);
}

export const ROUTE_PERMISSION_RULES: Array<{
  path: string;
  requiredPermissions: PermissionRequirement;
}> = [
  { path: "/leads", requiredPermissions: "leads:read" },
  { path: "/deals", requiredPermissions: "deals:read" },
  { path: "/contacts", requiredPermissions: "contacts:read" },
  { path: "/tags", requiredPermissions: ["tags:read", "tags:write"] },
  { path: "/products", requiredPermissions: "products:read" },
  {
    path: "/settings/team",
    requiredPermissions: ["team:read", "team:invite", "team:remove"],
  },
  { path: "/settings/roles", requiredPermissions: ["roles:read", "roles:write"] },
  {
    path: "/settings",
    requiredPermissions: ["org:settings", "team:read", "team:invite", "roles:read", "roles:write"],
  },
];

export function getRoutePermissionRequirement(pathname: string): PermissionRequirement | undefined {
  const sortedRules = [...ROUTE_PERMISSION_RULES].sort((a, b) => b.path.length - a.path.length);
  return sortedRules.find((rule) => pathname === rule.path || pathname.startsWith(`${rule.path}/`))
    ?.requiredPermissions;
}

