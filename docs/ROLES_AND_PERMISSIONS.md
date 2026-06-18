# Roles and Permissions System Guide

This document defines the roles, permissions, and visibility rules in the CRM frontend. It serves as a developer guide for enforcing access control on pages, menus, action buttons, and data views.

---

## 1. Role Hierarchies (Persona-based)

The CRM defines four primary roles, parsed from the user's authentication token (`role` parameter):

| Role | Persona | Access Level | Description |
| :--- | :--- | :--- | :--- |
| **Owner** | Org Creator | **Full Superuser** | Has absolute control over the organization. Cannot be deleted or downgraded. Has all permission keys enabled by default. |
| **Admin** | Administrator | **High/System** | Can manage team members, roles, settings, integrations, webhooks, API keys, and system audit logs. |
| **Manager** | Team Supervisor | **Medium/Supervisory** | Monitors team members, assigns leads, views team-wide lists, reports, and manages catalog categories/products. |
| **Sales (Agent)** | Frontline Representative | **Operational** | Focuses on day-to-day operations. Restricted to viewing, editing, and deleting their own leads, deals, contacts, tasks, and reminders. |

---

## 2. Permissions Mapping Matrix

Permissions in the CRM follow the `module:action` namespace convention (e.g., `leads:create`). Below is the catalog of permission keys defined in the system:

### A. Leads & Pipelines (`leads`)
* `leads:view` — View lead lists and profiles.
* `leads:create` — Add new leads.
* `leads:update` — Edit lead details.
* `leads:delete` — Delete own leads.
* `leads:delete_own` — Delete only leads assigned to oneself.
* `leads:delete_team` — Delete leads assigned to subordinates.
* `leads:delete_any` — Delete any lead in the org.
* `leads:permanent_delete` — Permanently erase leads (bypass trash).
* `leads:manage` — View all org leads, assign leads, and convert lead status.
* `leads:import` — Import leads in bulk via CSV/XLSX.
* `leads:export` — Export leads data to CSV.
* `leads:view-activity` — View history trail and timelines.

### B. Deals & Pipelines (`deals`)
* `deals:view` — View pipeline deals.
* `deals:create` — Create a new deal in a pipeline.
* `deals:update` — Edit deal values and custom details.
* `deals:delete` — Delete deals.
* `deals:delete_own` — Delete own deals.
* `deals:delete_team` — Delete team members' deals.
* `deals:delete_any` — Admin deal delete override.
* `deals:permanent_delete` — Erase deals permanently.
* `deals:manage` — Manage stages and pipeline configuration.

### C. Contacts (`contacts`)
* `contacts:view` — Access contact directory.
* `contacts:create` — Create contact profiles.
* `contacts:update` — Edit contact records.
* `contacts:delete` — Delete contact records.
* `contacts:delete_own` — Delete contacts created by oneself.
* `contacts:delete_team` — Delete team members' contacts.
* `contacts:delete_any` — Admin contact delete override.
* `contacts:permanent_delete` — Erase contacts permanently.
* `contacts:export` — Export contact lists to CSV.
* `contacts:export_team` — Export team contacts to CSV.
* `contacts:bulk_delete` — Bulk delete multiple contacts.
* `contacts:manage` — Full contact visibility.

### D. Team & Users (`users` & `team`)
* `users:view` — View team member profiles.
* `users:create` — Send email invitations/invite codes.
* `users:update` — Change member status, roles, or attributes.
* `users:delete` — Remove members from the organization.
* `team:view` — Access team roster page.
* `team:manage` — Organize team divisions or invite codes.

### E. Roles (`roles`)
* `roles:manage` — Create, edit, clone, delete, and assign roles.

### F. Tasks & Reminders (`tasks` & `reminders`)
* `tasks:view` — View task boards (own or org-wide based on `tasks:manage`).
* `tasks:create` — Create new tasks.
* `tasks:update` — Update or mark tasks as completed.
* `tasks:delete` — Delete tasks.
* `tasks:assign` — Assign tasks to other team members.
* `tasks:manage` — View/edit all tasks in the organization.
* `reminders:view` — View calendar reminders.
* `reminders:create` — Setup scheduled reminders.
* `reminders:update` — Edit scheduled reminders.
* `reminders:delete` — Delete scheduled reminders.
* `reminders:complete` — Mark reminders as done.
* `reminders:assign` — Assign reminders to other members.
* `reminders:manage` — Admin view of all organization reminders.

### G. System Settings & Administration (`settings` & `admin`)
* `settings:view` — View organization general information.
* `settings:manage` — Edit organization general configuration.
* `automations:view` — View automated workflows (e.g. auto-assign).
* `automations:manage` — Setup new automation workflows.
* `api-keys:manage` — Generate and revoke API tokens.
* `audit:view` — Access security audit log files.
* `tags:view` — View available tag collections.
* `tags:manage` — Add, edit, or delete tag entities.
* `lists:view` — View saved smart lists.
* `lists:create` — Save queries as smart lists.
* `lists:manage` — Admin control over saved shared lists.
* `admin:manage` — Access system health dashboards.

---

## 3. Presets Configuration

The CRM provides role presets to easily set default permissions for new roles (`components/roles/presenters/role-form.presenter.tsx`):

1. **Admin Preset:** Includes **all** keys (`users:view` through `admin:manage`).
2. **Manager Preset:** Excludes high-risk system features (`api-keys:manage`, `audit:view`, `automations:manage`, `roles:manage`, `users:delete`) but has broad org-wide leads/deals management.
3. **Sales (Agent) Preset:** Restricted exclusively to `own` scopes for deletion (e.g., `leads:delete_own`, `deals:delete_own`, `contacts:delete_own`) and lacks system admin permissions.

---

## 4. Frontend Developer Integration Guide

To enforce this role and permission hierarchy in your components, follow these best practices:

### A. Exposing Permissions in Auth State
Since permissions are retrieved dynamically for the logged-in team member, we can create a frontend hook `useHasPermission` to perform checks.

#### Step 1: Create the Hook (`hooks/use-has-permission.ts`)
```typescript
import { useAuthStore } from "@/stores/auth-store";

/**
 * Hook to check if the current user possesses a specific permission.
 * Owners bypass all checks and always return true.
 * 
 * @param permissionKey The key to evaluate (e.g., "leads:delete_any")
 * @returns boolean
 */
export function useHasPermission(permissionKey: string): boolean {
  const { userRole, user } = useAuthStore();

  // Owners bypass all permission restrictions
  if (userRole === "owner") {
    return true;
  }

  // Get active user's permissions array from the authenticated context
  // (Assuming permissions are fetched and stored inside user context or a member query)
  const userPermissions: string[] = (user as any)?.permissions || [];

  return userPermissions.includes(permissionKey);
}
```

---

### B. Hiding UI Controls & Action Buttons
Wrap components or conditionally render action buttons based on the user's permissions:

```tsx
import { useHasPermission } from "@/hooks/use-has-permission";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LeadActionButtons({ lead }: { lead: any }) {
  const canDeleteAny = useHasPermission("leads:delete_any");
  const canDeleteOwn = useHasPermission("leads:delete_own");
  const { user } = useAuthStore();

  // Determine delete visibility
  const isOwner = lead.assignedToId === user?.id;
  const showDeleteButton = canDeleteAny || (canDeleteOwn && isOwner);

  return (
    <div className="flex gap-2">
      <Button variant="outline">Edit Lead</Button>
      
      {showDeleteButton && (
        <Button variant="destructive">
          <Trash2 size={16} className="mr-2" /> Delete Lead
        </Button>
      )}
    </div>
  );
}
```

---

### C. Conditionally Hiding Navigation Items (`components/layout/dashboard-sidebar.tsx`)
Filter navigation links so users do not see links to pages they are not authorized to view:

```typescript
// Define permissions required for specific tabs
const navItemPermissions: Record<string, string> = {
  "/settings": "settings:view",
  "/pipelines": "leads:manage",
  "/tags": "tags:view",
  "/categories": "categories:manage",
};

export function DashboardSidebar() {
  const { userRole, user } = useAuthStore();
  const permissions = (user as any)?.permissions || [];

  // Filter items based on permissions
  const authorizedNavItems = navItems.filter((item) => {
    // Owner can access all tabs
    if (userRole === "owner") return true;

    const requiredPermission = navItemPermissions[item.href];
    if (!requiredPermission) return true; // Default visible if no permission mapping

    return permissions.includes(requiredPermission);
  });

  return (
    <nav className="space-y-1">
      <NavLinks items={authorizedNavItems} ... />
    </nav>
  );
}
```

---

### D. Securing Next.js Page Routes
To prevent users from typing URLs directly into the address bar to bypass UI controls, perform a validation check in the page component:

```tsx
"use client";

import { useHasPermission } from "@/hooks/use-has-permission";
import { ShieldAlert } from "lucide-react";

export default function AuditLogsPage() {
  const isAuthorized = useHasPermission("audit:view");

  if (!isAuthorized) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center">
        <ShieldAlert className="h-16 w-16 text-red-500 mb-4" />
        <h2 className="text-xl font-bold text-gray-800">Access Denied</h2>
        <p className="text-sm text-gray-500 max-w-sm mt-2">
          You do not have the required permissions to view the security audit logs.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Audit Logs</h1>
      {/* ... Audit list logs */}
    </div>
  );
}
```
