import type { ActionItem } from "@/types/actions";

export const adminActions: ActionItem[] = [
  {
    title: "Unassigned Leads",
    value: "12",
    action: "View leads →",
    color: "bg-yellow-100",
  },
  {
    title: "Not Contacted",
    value: "8",
    action: "Reach out now →",
    color: "bg-blue-100",
  },
  {
    title: "Missed Follow-Ups",
    value: "5",
    action: "Follow up now →",
    color: "bg-red-100",
  },
  {
    title: "Automation Failed",
    value: "2",
    action: "Review now →",
    color: "bg-orange-100",
  },
];
