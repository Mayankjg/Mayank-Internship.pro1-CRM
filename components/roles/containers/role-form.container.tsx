"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { 
  useRole, 
  usePermissions, 
  useCreateRole, 
  useUpdateRole 
} from "@/hooks/use-role";
import { useOrgStore } from "@/stores/org-store";
import { RoleFormPresenter } from "../presenters/role-form.presenter";
import { usePermissionSet } from "../presenters/permission-editor.presenter";
import type { PermissionGroupData, RolePermissionData } from "@/types";

interface Props {
  roleId?: string; // undefined = create mode
}

// Group flat PermissionData[] from the API into PermissionGroupData[]
// by splitting the key prefix (e.g. "contacts:read" → group "contacts")
function groupPermissions(
  permKeys: string[]
): PermissionGroupData[] {
  const groupMap = new Map<string, string[]>();

  for (const key of permKeys) {
    const prefix = key.split(":")[0] ?? key;
    if (!groupMap.has(prefix)) groupMap.set(prefix, []);
    groupMap.get(prefix)!.push(key);
  }

  return Array.from(groupMap.entries()).map(([prefix, permissions]) => ({
    key:   prefix,
    label: prefix.charAt(0).toUpperCase() + prefix.slice(1),
    permissions,
  }));
}

export function RoleFormContainer({ roleId }: Props) {
  const router = useRouter();
  const isEdit = !!roleId;

  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId = activeOrg?.id || "";

  // Real hooks
  const roleQuery     = useRole(orgId, roleId ?? "");
  const permsQuery    = usePermissions(orgId);
  const createRole    = useCreateRole(orgId);
  const updateRole    = useUpdateRole(orgId, roleId ?? "");

  // Build permission groups from the flat API list
  const permKeys = (permsQuery.data ?? []).map((p: RolePermissionData) => p.key);
  const groups   = groupPermissions(permKeys);

  // Form state
  const [name, setName]               = useState("");
  const [description, setDescription] = useState("");
  const [dirty, setDirty]             = useState(false);
  const [originalName, setOriginalName]   = useState("");
  const [originalDesc, setOriginalDesc]   = useState("");
  const [originalPerms, setOriginalPerms] = useState<string[]>([]);

  const { selected, setSelected, reset, asArray } = usePermissionSet();

  // ─── Populate form when editing ──────────────────────────────────────────────

  useEffect(() => {
    if (!isEdit || !roleQuery.data) return;

    const role = roleQuery.data;
    setName(role.name);
    setDescription(role.description ?? "");
    const keys = role.permissions.map((p) => p.key);
    reset(keys);

    setOriginalName(role.name);
    setOriginalDesc(role.description ?? "");
    setOriginalPerms(keys);
  }, [isEdit, roleQuery.data, reset]);

  // ─── Dirty detection ─────────────────────────────────────────────────────────

  useEffect(() => {
    if (!isEdit) {
      setDirty(name.trim().length > 0 || asArray.length > 0);
      return;
    }
    const nameChanged  = name !== originalName;
    const descChanged  = description !== originalDesc;
    const permsChanged =
      asArray.length !== originalPerms.length ||
      asArray.some((p) => !originalPerms.includes(p));
    setDirty(nameChanged || descChanged || permsChanged);
  }, [name, description, asArray, originalName, originalDesc, originalPerms, isEdit]);

  // ─── Warn before navigating away ─────────────────────────────────────────────

  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  // ─── Save ─────────────────────────────────────────────────────────────────────

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error("Role name is required");
      return;
    }

    const payload = {
      name: name.trim(),
      description: description.trim() || undefined,
      permissions: asArray,
    };

    try {
      if (isEdit) {
        await updateRole.mutateAsync(payload);
        // Navigate back to roles list after successful update
        router.push("/settings/roles");
      } else {
        await createRole.mutateAsync(payload);
        // Navigate back to roles list after successful creation
        router.push("/settings/roles");
      }
    } catch (error) {
      // Error handled by hook
      console.error(error);
    }
  };

  const handleApplyPreset = (keys: string[]) => {
    reset(keys);
    setDirty(true);
  };

  const isLoading = (isEdit && roleQuery.isLoading) || permsQuery.isLoading;
  const isSaving = createRole.isCreating || updateRole.isUpdating;

  return (
    <RoleFormPresenter
      name={name}
      description={description}
      isSystem={false}
      isEdit={isEdit}
      groups={groups}
      selected={selected}
      permissionCount={asArray.length}
      loading={isLoading}
      saving={isSaving}
      dirty={dirty}
      onNameChange={setName}
      onDescriptionChange={setDescription}
      onPermissionsChange={setSelected}
      onApplyPreset={handleApplyPreset}
      onSave={handleSave}
    />
  );
}
