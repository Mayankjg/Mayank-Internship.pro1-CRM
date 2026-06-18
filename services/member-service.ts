import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type { ListMembersData } from "@/types";

// Typed response alias
export type ListMembersResponse = ApiResponse<ListMembersData>;

export const memberService = {
  // GET /v1/organizations/:orgId/members
  // res.data → { success, message, data: { total_members, members[] } }
  list: (orgId: string) =>
    api.get<ListMembersResponse>(API_ENDPOINTS.TEAMS.GET_ORG_MEMBERS(orgId)),
};
