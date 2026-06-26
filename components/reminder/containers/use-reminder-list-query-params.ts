import { useMemo } from "react";
import type { ListRemindersParams } from "@/hooks/use-reminder";
import type { ReminderFilterValues } from "@/components/reminder/presenters/reminder-filters-compact.presenter";

const formatDateOnly = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

interface UseReminderListQueryParamsOptions {
  activeTab: string;
  searchValue: string;
  filters: ReminderFilterValues;
  currentPage: number;
  itemsPerPage: number;
}

export function useReminderListQueryParams({
  activeTab,
  searchValue,
  filters,
  currentPage,
  itemsPerPage,
}: UseReminderListQueryParamsOptions): ListRemindersParams {
  return useMemo<ListRemindersParams>(() => {
    const params: ListRemindersParams = {
      page: currentPage,
      limit: itemsPerPage,
    };

    if (searchValue.trim()) params.search = searchValue.trim();
    if (filters.assignedTo.length > 0) params.assigned_to = filters.assignedTo[0];
    if (filters.createdBy.length > 0) params.created_by = filters.createdBy[0];

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    if (activeTab === "Pending") {
      params.status = "pending";
    } else if (activeTab === "Completed") {
      params.status = "completed";
    } else if (activeTab === "Today") {
      params.remind_at_date = formatDateOnly(today);
    } else if (activeTab === "Overdue") {
      params.status = "pending";
      params.remind_at_to = now.toISOString();
    }

    if (filters.timing) {
      switch (filters.timing) {
        case "today":
          params.remind_at_date = formatDateOnly(today);
          break;
        case "tomorrow": {
          const tomorrow = new Date(today);
          tomorrow.setDate(tomorrow.getDate() + 1);
          params.remind_at_date = formatDateOnly(tomorrow);
          break;
        }
        case "this-week": {
          const endOfWeek = new Date(today);
          endOfWeek.setDate(endOfWeek.getDate() + (7 - today.getDay()));
          params.remind_at_from = formatDateOnly(today);
          params.remind_at_to = formatDateOnly(endOfWeek);
          break;
        }
        case "next-week": {
          const nextWeekStart = new Date(today);
          nextWeekStart.setDate(nextWeekStart.getDate() + (7 - today.getDay() + 1));
          const nextWeekEnd = new Date(nextWeekStart);
          nextWeekEnd.setDate(nextWeekEnd.getDate() + 6);
          params.remind_at_from = formatDateOnly(nextWeekStart);
          params.remind_at_to = formatDateOnly(nextWeekEnd);
          break;
        }
      }
    }

    return params;
  }, [activeTab, currentPage, filters, itemsPerPage, searchValue]);
}