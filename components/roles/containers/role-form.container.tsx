"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { sampleRoles, samplePermissionGroups } from "@/mocks/roles";
import { RoleFormPresenter } from "../presenters/role-form.presenter";
import { usePermissionSet } from "../presenters/permission-editor.presenter";
import type { PermissionGroupData } from "@/types/role/role.api";
import { toast } from "sonner";

interface Props {
  roleId?: string; // undefined = create mode
}

export function RoleFormContainer({ roleId }: Props) {
  const router = useRouter();
  const isEdit = !!roleId;

  // Form state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isSystem, setIsSystem] = useState(false);
  const [groups] = useState<PermissionGroupData[]>(samplePermissionGroups);
  const { selected, setSelected, reset, asArray } = usePermissionSet();

  // Loading / saving states
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  // Track original state for dirty detection
  const [originalName, setOriginalName] = useState("");
  const [originalDesc, setOriginalDesc] = useState("");
  const [originalPerms, setOriginalPerms] = useState<string[]>([]);

  // ─── Load role in edit mode ─────────────────────────────────────────────────

  useEffect(() => {
    if (!roleId) return;

    const role = sampleRoles.find((r) => r.id === roleId);
    if (!role) {
      toast.error("Role not found");
      router.push("/settings/roles");
      return;
    }

    setName(role.name);
    setDescription(role.description ?? "");
    setIsSystem(role.isSystem);
    reset(role.permissions);

    setOriginalName(role.name);
    setOriginalDesc(role.description ?? "");
    setOriginalPerms(role.permissions);
  }, [roleId, reset, router]);

  // ─── Dirty detection ────────────────────────────────────────────────────────

  useEffect(() => {
    if (!isEdit) {
      setDirty(name.trim().length > 0 || asArray.length > 0);
      return;
    }
    const nameChanged = name !== originalName;
    const descChanged = description !== originalDesc;
    const permsChanged =
      asArray.length !== originalPerms.length ||
      asArray.some((p) => !originalPerms.includes(p));
    setDirty(nameChanged || descChanged || permsChanged);
  }, [name, description, asArray, originalName, originalDesc, originalPerms, isEdit]);

  // ─── Warn before navigating away with unsaved changes ───────────────────────

  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  // ─── Save handler ───────────────────────────────────────────────────────────

  const handleSave = () => {
    if (!name.trim()) {
      toast.error("Role name is required");
      return;
    }
    setSaving(true);

    // Simulate async save
    setTimeout(() => {
      if (isEdit) {
        toast.success("Role updated successfully");
      } else {
        toast.success(`Role "${name.trim()}" created`);
      }
      setSaving(false);
      router.push("/settings/roles");
    }, 500);
  };

  // ─── Apply preset ───────────────────────────────────────────────────────────

  const handleApplyPreset = (keys: string[]) => {
    reset(keys);
    setDirty(true);
  };

  // ─── Render ─────────────────────────────────────────────────────────────────

  return (
    <RoleFormPresenter
      name={name}
      description={description}
      isSystem={isSystem}
      isEdit={isEdit}
      groups={groups}
      selected={selected}
      permissionCount={asArray.length}
      loading={false}
      saving={saving}
      dirty={dirty}
      onNameChange={setName}
      onDescriptionChange={setDescription}
      onPermissionsChange={setSelected}
      onApplyPreset={handleApplyPreset}
      onSave={handleSave}
    />
  );
}
