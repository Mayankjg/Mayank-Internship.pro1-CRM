"use client";

import { useState } from "react";
import { sampleRoles, mockCompareRoles } from "@/mocks/roles";
import type { UIRole } from "@/types/role/role.ui";
import { RoleListPresenter } from "../presenters/role-list.presenter";
import { CloneRoleModalPresenter } from "../presenters/clone-role-modal.presenter";
import { CompareRolesModalPresenter } from "../presenters/compare-roles-modal.presenter";
import { DeleteRoleModalPresenter } from "../presenters/delete-role-modal.presenter";
import { toast } from "sonner";

export function RoleListContainer() {
  const [roles, setRoles] = useState<UIRole[]>(sampleRoles);

  // Clone modal state
  const [cloneTarget, setCloneTarget] = useState<UIRole | null>(null);
  const [cloneName, setCloneName] = useState("");
  const [cloning, setCloning] = useState(false);

  // Compare modal state
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareRoleId, setCompareRoleId] = useState<string | undefined>();

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState<UIRole | null>(null);
  const [deleting, setDeleting] = useState(false);

  // ─── Provision default roles ────────────────────────────────────────────────

  const handleProvision = () => {
    // Already have sample roles loaded — nothing to provision in mock mode
    toast.success("Default roles are already provisioned.");
  };

  // ─── Repair system roles ────────────────────────────────────────────────────

  const handleRepair = () => {
    toast.success("All system roles are up to date. No changes needed.");
  };

  // ─── Clone role ─────────────────────────────────────────────────────────────

  const handleClone = () => {
    if (!cloneTarget || !cloneName.trim()) return;
    setCloning(true);

    // Simulate async delay
    setTimeout(() => {
      const cloned: UIRole = {
        ...cloneTarget,
        id: `role-${Date.now()}`,
        name: cloneName.trim(),
        isSystem: false,
        templateKey: null,
        createdAt: new Date().toISOString(),
        memberCount: 0,
      };
      setRoles((prev) => [...prev, cloned]);
      toast.success(`Role "${cloneName.trim()}" created from "${cloneTarget.name}"`);
      setCloneTarget(null);
      setCloneName("");
      setCloning(false);
    }, 500);
  };

  // ─── Delete role ────────────────────────────────────────────────────────────

  const handleDelete = () => {
    if (!deleteTarget) return;
    setDeleting(true);

    setTimeout(() => {
      setRoles((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      toast.success(`Role "${deleteTarget.name}" deleted`);
      setDeleteTarget(null);
      setDeleting(false);
    }, 400);
  };

  // ─── Render ─────────────────────────────────────────────────────────────────

  return (
    <>
      <RoleListPresenter
        roles={roles}
        loading={false}
        onRefresh={() => setRoles(sampleRoles)}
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
        onOpenChange={(open: boolean) => {
          if (!open && !cloning) {
            setCloneTarget(null);
            setCloneName("");
          }
        }}
        name={cloneName}
        onNameChange={setCloneName}
        onClone={handleClone}
        cloning={cloning}
      />

      <CompareRolesModalPresenter
        roles={roles}
        initialRoleId={compareRoleId}
        open={compareOpen}
        onOpenChange={setCompareOpen}
        compareRoles={mockCompareRoles}
      />

      <DeleteRoleModalPresenter
        role={deleteTarget}
        open={!!deleteTarget}
        onOpenChange={(open: boolean) => {
          if (!open && !deleting) setDeleteTarget(null);
        }}
        onDelete={handleDelete}
        deleting={deleting}
      />
    </>
  );
}
