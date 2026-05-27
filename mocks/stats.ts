import type { Stat } from "@/types/stats";

export const stats: Stat[] = [
  {
    title: "Total Leads",
    value: "1,247",
    change: "+18.6%",
    description: "vs last 30 days",
    color: "bg-green-100",
  },
  {
    title: "New / Unassigned",
    value: "12",
    change: "-8%",
    description: "Needs attention",
    color: "bg-blue-100",
  },
  {
    title: "Today's Follow-Ups",
    value: "28",
    change: "+12%",
    description: "Scheduled today",
    color: "bg-yellow-100",
  },
  {
    title: "Missed Follow-Ups",
    value: "5",
    change: "+25%",
    description: "Action required",
    color: "bg-red-100",
  },
  {
    title: "Hot Leads",
    value: "23",
    change: "+15%",
    description: "High priority",
    color: "bg-orange-100",
  },
  {
    title: "Demo Scheduled",
    value: "16",
    change: "+23%",
    description: "Upcoming demos",
    color: "bg-purple-100",
  },
  {
    title: "Won This Month",
    value: "37",
    change: "+32%",
    description: "Revenue $18,450",
    color: "bg-emerald-100",
  },
  {
    title: "Closed Leads",
    value: "94",
    change: "+11%",
    description: "Total closed all time",
    color: "bg-cyan-100",
  },
];
