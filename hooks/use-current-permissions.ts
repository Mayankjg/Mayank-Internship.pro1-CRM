"use client";

import { useMemo } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { useOrgStore } from "@/stores/org-store";
import { useMembers } from "@/hooks/use-member";
import { decodeAccessToken } from "@/lib/utils/jwt-utils";
import { getCurrentToken } from "@/lib/core/api";
import {
  ADMIN_ORG_ROLES,
  getModuleCapabilities,
  hasAnyPermission,
  type PermissionModule,
  type PermissionRequirement,
} from "@/lib/permissions";

function getTokenUserId(): string | null {
  if (typeof window === "undefined") return null;
  const token = getCurrentToken();
  if (!token) return null;
  const decoded = decodeAccessToken(token);
  const tokenId = decoded?.sub ?? decoded?.id;
  return tokenId ? String(tokenId) : null;
}

export function useCurrentPermissions() {
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const authUser = useAuthStore((state) => state.user);
  const tokenUserId = getTokenUserId();
  const userId = authUser?.id ?? tokenUserId;
  const membersQuery = useMembers(activeOrg?.id ?? "");

  const currentMember = useMemo(() => {
    if (!userId) return null;
    return membersQuery.data?.members.find((member) => member.user.id === userId) ?? null;
  }, [membersQuery.data?.members, userId]);

  const permissionKeys = useMemo(
    () => new Set(currentMember?.permissions.map((permission) => permission.key) ?? []),
    [currentMember?.permissions]
  );

  const hasFullAccess = ADMIN_ORG_ROLES.has(activeOrg?.role ?? "");

  return {
    activeOrg,
    currentMember,
    permissionKeys,
    hasFullAccess,
    isLoading: membersQuery.isLoading || membersQuery.isFetching,
    canAccess: (requiredPermissions?: PermissionRequirement) =>
      hasAnyPermission(permissionKeys, requiredPermissions, hasFullAccess),
    getModuleCapabilities: (module: PermissionModule) =>
      getModuleCapabilities(module, permissionKeys, hasFullAccess),
  };
}

