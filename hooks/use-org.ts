import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  orgService,
  type CreateOrgPayload,
} from "@/services/org-service";
import { useOrgStore } from "@/stores/org-store";
import { toActiveOrgFromList, toActiveOrgFromData } from "@/types";
import { getUserFriendlyError } from "@/lib/errors";

export { type CreateOrgPayload };

// Join functionality moved to use-invite.ts
// useJoinByCode  → use-invite
// useJoinByEmail → use-invite

/* =========================
   Query Keys
========================= */

export const orgKeys = {
  all:   ["org"] as const,
  myOrg: ["org", "me"] as const,
};

/* =========================
   useMyOrg
   Fetch current user's organizations list.
   Returns null if user has no org yet ("homeless" state).
========================= */

export function useMyOrg() {
  return useQuery({
    queryKey: orgKeys.myOrg,
    queryFn:  () => orgService.getMyOrganizations().then((res) => res.data),
    select:   (response: any) => {
      if (!response.success || !response.data?.organizations?.length) return null;
      return response.data.organizations.map(toActiveOrgFromList);
    },
    retry: false, // 404 = no org — don't retry
  });
}

/* =========================
   useCreateOrg
   POST /v1/organizations/ — user creates a new organization and becomes ADMIN
========================= */

export function useCreateOrg() {
  const router = useRouter();
  const setOrg = useOrgStore((state) => state.setOrg);

  const mutation = useMutation({
    // res.data → ApiResponse<CreateOrgData>
    // = { success, message, data: { organization } }
    // membership is NOT returned — creator is always admin (handled server-side)
    mutationFn: async (payload: CreateOrgPayload) => {
      const res = await orgService.create(payload);

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to create organization"
        );
        error.response = {
          status: 400,
          data: { success: false, message: res.data.message },
        };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response) => {
      // Creator is always admin — role is not in the response
      const activeOrg = toActiveOrgFromData(response.data.organization, "admin");
      setOrg(activeOrg);
      toast.success(
        response.message ?? `${activeOrg.name} has been created successfully.`
      );
      router.replace("/dashboard");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "createOrg"));
    },
  });

  return {
    ...mutation,
    isCreating: mutation.isPending,
  };
}