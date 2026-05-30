import { useQuery } from "@tanstack/react-query";
import { memberService } from "@/services/member-service";
import { toUIMember } from "@/types";

/* =========================
   Query Keys
========================= */

export const memberKeys = {
  all:   (orgId: string) => ["members", orgId] as const,
  lists: (orgId: string) => ["members", orgId, "list"] as const,
};

/* =========================
   useMembers
   GET /v1/organizations/:orgId/members
   Returns normalised members list + total count.
========================= */

export function useMembers(orgId: string) {
  return useQuery({
    queryKey: memberKeys.lists(orgId),
    queryFn:  () => memberService.list(orgId).then((res) => res.data),
    enabled:  !!orgId,
    select:   (response) => {
      if (!response.success || !response.data?.members) {
        return { members: [], total_members: 0 };
      }
      return {
        members:       response.data.members.map(toUIMember),
        total_members: response.data.total_members,
      };
    },
  });
}