import { useMemo } from "react";
import { useAuthStore } from "@/stores/auth-store";
import type { ListLeadsParams } from "@/hooks/use-lead";
import type { LeadFilterValues } from "@/stores/lead-store";

const TAB_MAPPING: Record<string, string> = {
  All:        "all",
  "My Leads": "my",
  New:        "new",
  Unassigned: "unassigned",
  Today:      "today",
  Upcoming:   "upcoming",
  Missed:     "missed",
  Hot:        "hot",
  Won:        "won",
  Lost:       "lost",
  Void:       "void",
};

const formatDateOnly = (date: Date): string => {
  const year  = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day   = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

interface UseLeadListQueryParamsOptions {
  activeTab: string;
  searchValue: string;
  filters: LeadFilterValues;
  currentPage: number;
  itemsPerPage: number;
}

export function useLeadListQueryParams({
  activeTab,
  searchValue,
  filters,
  currentPage,
  itemsPerPage,
}: UseLeadListQueryParamsOptions): ListLeadsParams {
  const currentUserId = useAuthStore((state) => state.user?.id);

  return useMemo<ListLeadsParams>(() => {
    const params: ListLeadsParams = {
      page:  currentPage,
      limit: itemsPerPage,
    };

    if (searchValue.trim())            params.search      = searchValue.trim();
    if (TAB_MAPPING[activeTab])        params.tab         = TAB_MAPPING[activeTab];

    // "My Leads" tab: also inject the current user's ID as assigned_to
    if (activeTab === "My Leads" && currentUserId) {
      params.assigned_to = currentUserId;
    } else {
      if (filters.source.length > 0)     params.source      = filters.source[0];
      if (filters.stage.length > 0)      params.status      = filters.stage[0];
      if (filters.priority.length > 0)   params.priority    = filters.priority[0].toLowerCase();
      if (filters.product.length > 0)    params.product_id  = filters.product[0];
      if (filters.assignedTo.length > 0) params.assigned_to = filters.assignedTo[0];
    }

    if (filters.followUpDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      switch (filters.followUpDate) {
        case "Today":
          params.follow_up_date = formatDateOnly(today);
          break;
        case "Tomorrow": {
          const tomorrow = new Date(today);
          tomorrow.setDate(tomorrow.getDate() + 1);
          params.follow_up_date = formatDateOnly(tomorrow);
          break;
        }
        case "This Week": {
          const endOfWeek = new Date(today);
          endOfWeek.setDate(endOfWeek.getDate() + (7 - today.getDay()));
          params.follow_up_from = formatDateOnly(today);
          params.follow_up_to   = formatDateOnly(endOfWeek);
          break;
        }
        case "Next Week": {
          const nextWeekStart = new Date(today);
          nextWeekStart.setDate(nextWeekStart.getDate() + (7 - today.getDay() + 1));
          const nextWeekEnd = new Date(nextWeekStart);
          nextWeekEnd.setDate(nextWeekEnd.getDate() + 6);
          params.follow_up_from = formatDateOnly(nextWeekStart);
          params.follow_up_to   = formatDateOnly(nextWeekEnd);
          break;
        }
        case "Overdue": {
          const yesterday = new Date(today);
          yesterday.setDate(yesterday.getDate() - 1);
          params.follow_up_to = formatDateOnly(yesterday);
          break;
        }
        default:
          if (
            filters.followUpDate.includes("-") ||
            filters.followUpDate.includes("/")
          ) {
            params.follow_up_date = filters.followUpDate;
          }
      }
    }

    return params;
  }, [activeTab, currentPage, currentUserId, filters, itemsPerPage, searchValue]);
}
