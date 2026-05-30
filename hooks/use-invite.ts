import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  inviteService,
  type SendEmailInvitePayload,
  type CreateInviteCodePayload,
  type JoinByCodePayload,
  type JoinByEmailPayload,
} from "@/services/invite-service";
import { toActiveOrgFromData } from "@/types";
import { useAppStore } from "@/stores/app-store";
import { getUserFriendlyError } from "@/lib/errors";

export type {
  SendEmailInvitePayload,
  CreateInviteCodePayload,
  JoinByCodePayload,
  JoinByEmailPayload,
};

/* =========================
   Query Keys
========================= */

export const inviteKeys = {
  codes: (orgId: string) => ["invite", orgId, "codes"] as const,
};

/* =========================
   useInviteCodes
   GET /v1/organizations/:orgId/invite/codes
========================= */

export function useInviteCodes(orgId: string) {
  return useQuery({
    queryKey: inviteKeys.codes(orgId),
    queryFn:  () => inviteService.listCodes(orgId).then((res) => res.data),
    enabled:  !!orgId,
    select:   (response) => {
      if (!response.success || !response.data?.codes) return [];
      return response.data.codes;   // InviteCodeItem[] — no normalisation needed
    },
  });
}

/* =========================
   useSendEmailInvite
   POST /v1/organizations/:orgId/invite/email
========================= */

export function useSendEmailInvite(orgId: string) {
  return useMutation({
    mutationFn: async (payload: SendEmailInvitePayload) => {
      const res = await inviteService.sendEmailInvite(orgId, payload);

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to send invite"
        );
        error.response = { status: 400, data: res.data };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response) => {
      toast.success(response.message ?? "Invite email sent successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "sendInvite"));
    },
  });
}

/* =========================
   useCreateInviteCode
   POST /v1/organizations/:orgId/invite/code
========================= */

export function useCreateInviteCode(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateInviteCodePayload) => {
      const res = await inviteService.createCode(orgId, payload);

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to create invite code"
        );
        error.response = { status: 400, data: res.data };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response) => {
      // Refetch codes list so new code appears immediately
      queryClient.invalidateQueries({ queryKey: inviteKeys.codes(orgId) });
      toast.success(response.message ?? "Invite code created successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "createInviteCode"));
    },
  });
}

/* =========================
   useJoinByCode
   POST /v1/organizations/join/code  — NO orgId
========================= */

export function useJoinByCode() {
  const router = useRouter();
  const setOrg = useAppStore((state: any) => state.setOrg);

  return useMutation({
    mutationFn: async (payload: JoinByCodePayload) => {
      const res = await inviteService.joinByCode(payload);

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to join organization"
        );
        error.response = { status: 400, data: res.data };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response) => {
      // Join response has no role — user joined as whatever the invite specified
      // Default to "member" until /me or org detail is fetched
      const activeOrg = toActiveOrgFromData(
        response.data.organization,
        "member"
      );
      setOrg(activeOrg);
      toast.success(response.message ?? `Welcome to ${activeOrg.name}!`);
      router.replace("/dashboard");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "joinOrg"));
    },
  });
}

/* =========================
   useJoinByEmail
   POST /v1/organizations/join/email  — NO orgId
========================= */

export function useJoinByEmail() {
  const router = useRouter();
  const setOrg = useAppStore((state: any) => state.setOrg);

  return useMutation({
    mutationFn: async (payload: JoinByEmailPayload) => {
      const res = await inviteService.joinByEmail(payload);

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to join organization"
        );
        error.response = { status: 400, data: res.data };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response) => {
      const activeOrg = toActiveOrgFromData(
        response.data.organization,
        "member"
      );
      setOrg(activeOrg);
      toast.success(response.message ?? `Welcome to ${activeOrg.name}!`);
      router.replace("/dashboard");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "joinOrg"));
    },
  });
}