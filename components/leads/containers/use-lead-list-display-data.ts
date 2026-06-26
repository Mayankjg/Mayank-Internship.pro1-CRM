import { useMemo } from "react";
import { useMembers } from "@/hooks/use-member";
import { useProducts } from "@/hooks/use-product";
import { useTags } from "@/hooks/use-tag";
import type { LeadTabCounts as ApiLeadTabCounts } from "@/types";
import type { TeamMember } from "../presenters/lead-table.presenter";
import type { LeadTabCounts } from "../presenters/lead-tabs.presenter";

interface UseLeadListDisplayDataOptions {
  orgId: string;
  apiTabCounts?: ApiLeadTabCounts | null;
}

interface LeadStatCard {
  title: string;
  value: string;
  change: string;
  color: string;
  icon: string;
}

export function useLeadListDisplayData({
  orgId,
  apiTabCounts,
}: UseLeadListDisplayDataOptions) {
  const tagsQuery = useTags(orgId);
  const membersQuery = useMembers(orgId);
  const productsQuery = useProducts(orgId);

  const tagOptions = useMemo(
    () => (tagsQuery.data?.tags ?? []).map((tag) => ({
      id: tag.id,
      name: tag.name,
      color: tag.color,
    })),
    [tagsQuery.data?.tags]
  );

  const teamMembers: TeamMember[] = useMemo(
    () => (membersQuery.data?.members ?? []).map((member) => ({
      id: member.user.id,
      name: member.user.name,
      role: member.role.name,
    })),
    [membersQuery.data?.members]
  );

  const productOptions = useMemo(
    () => (productsQuery.data?.products ?? []).map((product) => ({
      id: product.id,
      name: product.name,
      price: product.price.toString(),
      currency: product.currency,
    })),
    [productsQuery.data?.products]
  );

  const tabCounts: LeadTabCounts = useMemo(
    () => ({
      All:        apiTabCounts?.all ?? 0,
      New:        apiTabCounts?.new ?? 0,
      Unassigned: apiTabCounts?.unassigned ?? 0,
      Today:      apiTabCounts?.today ?? 0,
      Upcoming:   apiTabCounts?.upcoming ?? 0,
      Missed:     apiTabCounts?.missed ?? 0,
      Hot:        apiTabCounts?.hot ?? 0,
      Won:        apiTabCounts?.won ?? 0,
      Lost:       apiTabCounts?.lost ?? 0,
      Void:       apiTabCounts?.void ?? 0,
    }),
    [apiTabCounts]
  );

  const stats: LeadStatCard[] = useMemo(
    () => [
      { title: "Total Leads", value: tabCounts.All.toString(), change: "0", color: "bg-green-100", icon: "users" },
      { title: "New / Unassigned", value: tabCounts.Unassigned.toString(), change: "0", color: "bg-blue-100", icon: "user-plus" },
      { title: "Today's Follow-Ups", value: tabCounts.Today.toString(), change: "0", color: "bg-yellow-100", icon: "calendar" },
      { title: "Missed Follow-Ups", value: tabCounts.Missed.toString(), change: "0", color: "bg-red-100", icon: "alert-circle" },
      { title: "Hot Leads", value: tabCounts.Hot.toString(), change: "0", color: "bg-orange-100", icon: "flame" },
      { title: "CONVERTED", value: tabCounts.Won.toString(), change: "0", color: "bg-emerald-100", icon: "trophy" },
      { title: "UNQUALIFIED / LOST", value: tabCounts.Lost.toString(), change: "0", color: "bg-cyan-100", icon: "check-circle" },
    ],
    [tabCounts]
  );

  return {
    tagOptions,
    teamMembers,
    productOptions,
    tabCounts,
    stats,
  };
}
