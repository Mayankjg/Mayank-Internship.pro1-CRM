"use client";

import { useState } from "react";
import { useRoles, useDeleteRole } from "@/hooks/use-role";
import { useOrgStore } from "@/stores/org-store";
import { useCurrentPermissions } from "@/hooks/use-current-permissions";
import { RoleListPresenter } from "../presenters/role-list.presenter";
import { DeleteRoleModalPresenter } from "../presenters/delete-role-modal.presenter";
import type { RoleListItem } from "@/types";
import { toast } from "sonner";

export function RoleListContainer() {
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId = activeOrg?.id || "";
  const { canAccess } = useCurrentPermissions();
  const canWriteRoles = canAccess("roles:write");

  // Real hooks
  const rolesQuery = useRoles(orgId);
  const roles = rolesQuery.data ?? [];
  const deleteRole = useDeleteRole(orgId);



  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState<RoleListItem | null>(null);

  // ─── Handlers ────────────────────────────────────────────────────────────────

  const handleProvision = async () => {
    if (!canWriteRoles) return;
    // TODO: wire up provision API when available
    toast.info("Provision default roles coming soon.");
  };



  const handleDelete = async () => {
    if (!deleteTarget || !canWriteRoles) return;

    try {
      // Toast is handled by the useDeleteRole hook
      await deleteRole.mutateAsync(deleteTarget.id);
      setDeleteTarget(null);
    } catch (error) {
      // Error handled by hook
      console.error(error);
    }
  };

  return (
    <>
      <RoleListPresenter
        roles={roles}
        loading={rolesQuery.isLoading}
        onProvision={canWriteRoles ? handleProvision : undefined}
        onDelete={canWriteRoles ? setDeleteTarget : undefined}
      />



      {canWriteRoles && (
        <DeleteRoleModalPresenter
        role={deleteTarget}
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        onDelete={handleDelete}
        deleting={deleteRole.isDeleting}
      />
      )}
    </>
  );
}
