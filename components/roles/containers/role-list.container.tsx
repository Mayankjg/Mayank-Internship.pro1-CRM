"use client";

import { useState } from "react";
import { useRoles, useDeleteRole } from "@/hooks/use-role";
import { useOrgStore } from "@/stores/org-store";
import { RoleListPresenter } from "../presenters/role-list.presenter";
import { CloneRoleModalPresenter } from "../presenters/clone-role-modal.presenter";
import { CompareRolesModalPresenter } from "../presenters/compare-roles-modal.presenter";
import { DeleteRoleModalPresenter } from "../presenters/delete-role-modal.presenter";
import type { RoleListItem } from "@/types";
import { toast } from "sonner";

export function RoleListContainer() {
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId = activeOrg?.id || "";

  // Real hooks
  const rolesQuery = useRoles(orgId);
  const roles = rolesQuery.data ?? [];
  const deleteRole = useDeleteRole(orgId);

  // Clone modal state
  const [cloneTarget, setCloneTarget] = useState<RoleListItem | null>(null);
  const [cloneName, setCloneName] = useState("");

  // Compare modal state
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareRoleId, setCompareRoleId] = useState<string | undefined>();

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState<RoleListItem | null>(null);

  // ─── Handlers ────────────────────────────────────────────────────────────────

  const handleProvision = async () => {
    // TODO: wire up provision API when available
    toast.info("Provision default roles coming soon.");
  };

  const handleRepair = () => {
    // TODO: wire up repair API when available
    toast.info("Repair system roles coming soon.");
  };

  const handleClone = () => {
    // TODO: wire up clone API when available
    toast.info("Clone role coming soon.");
    setCloneTarget(null);
    setCloneName("");
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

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
        onRefresh={() => rolesQuery.refetch()}
        onProvision={handleProvision}
        onRepair={handleRepair}
        onClone={(role) => {
          setCloneTarget(role);
          setCloneName("");
        }}
        onCompare={(roleId) => {
          setCompareRoleId(roleId);
          setCompareOpen(true);
        }}
        onDelete={setDeleteTarget}
      />

      <CloneRoleModalPresenter
        role={cloneTarget}
        open={!!cloneTarget}
        onOpenChange={(open) => {
          if (!open) {
            setCloneTarget(null);
            setCloneName("");
          }
        }}
        name={cloneName}
        onNameChange={setCloneName}
        onClone={handleClone}
        cloning={false}
      />

      <CompareRolesModalPresenter
        roles={roles}
        initialRoleId={compareRoleId}
        open={compareOpen}
        onOpenChange={setCompareOpen}
      />

      <DeleteRoleModalPresenter
        role={deleteTarget}
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        onDelete={handleDelete}
        deleting={deleteRole.isDeleting}
      />
    </>
  );
}
