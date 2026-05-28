"use client";

import {
  LeadListContainer,
  StatCardPresenter,
  ActionCardPresenter,
  SectionHeadingPresenter,
} from "@/components/leads";
import { useLeadDashboard } from "@/hooks/use-lead";
import { useOrgStore } from "@/stores/org-store";
import { Skeleton } from "@/components/ui/skeleton";

export default function LeadsPage() {
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId = activeOrg?.id || "";
  
  const { data: dashboard, isLoading } = useLeadDashboard(orgId);

  // Map API data to stat cards
  const stats = dashboard ? [
    {
      title: "Total Leads",
      value: dashboard.total_leads.count.toString(),
      change: dashboard.total_leads.change_pct !== null 
        ? `${dashboard.total_leads.change_pct > 0 ? '+' : ''}${dashboard.total_leads.change_pct}%`
        : '0%',
      description: dashboard.total_leads.label,
      color: "bg-green-100",
      icon: "users",
    },
    {
      title: "New / Unassigned",
      value: dashboard.new_unassigned.count.toString(),
      change: dashboard.new_unassigned.change_pct !== null
        ? `${dashboard.new_unassigned.change_pct > 0 ? '+' : ''}${dashboard.new_unassigned.change_pct}%`
        : '0%',
      description: dashboard.new_unassigned.label,
      color: "bg-blue-100",
      icon: "user-plus",
    },
    {
      title: "Today's Follow-Ups",
      value: dashboard.todays_followups.count.toString(),
      change: dashboard.todays_followups.change_pct !== null
        ? `${dashboard.todays_followups.change_pct > 0 ? '+' : ''}${dashboard.todays_followups.change_pct}%`
        : '0%',
      description: dashboard.todays_followups.label,
      color: "bg-yellow-100",
      icon: "calendar",
    },
    {
      title: "Missed Follow-Ups",
      value: dashboard.missed_followups.count.toString(),
      change: dashboard.missed_followups.change_pct !== null
        ? `${dashboard.missed_followups.change_pct > 0 ? '+' : ''}${dashboard.missed_followups.change_pct}%`
        : '0%',
      description: dashboard.missed_followups.label,
      color: "bg-red-100",
      icon: "alert-circle",
    },
    {
      title: "Hot Leads",
      value: dashboard.hot_leads.count.toString(),
      change: dashboard.hot_leads.change_pct !== null
        ? `${dashboard.hot_leads.change_pct > 0 ? '+' : ''}${dashboard.hot_leads.change_pct}%`
        : '0%',
      description: dashboard.hot_leads.label,
      color: "bg-orange-100",
      icon: "flame",
    },
    {
      title: "Demo Scheduled",
      value: dashboard.demo_scheduled.count.toString(),
      change: dashboard.demo_scheduled.change_pct !== null
        ? `${dashboard.demo_scheduled.change_pct > 0 ? '+' : ''}${dashboard.demo_scheduled.change_pct}%`
        : '0%',
      description: dashboard.demo_scheduled.label,
      color: "bg-purple-100",
      icon: "monitor",
    },
    {
      title: "Won This Month",
      value: dashboard.won_this_month.count.toString(),
      change: dashboard.won_this_month.change_pct !== null
        ? `${dashboard.won_this_month.change_pct > 0 ? '+' : ''}${dashboard.won_this_month.change_pct}%`
        : '0%',
      description: dashboard.won_this_month.label,
      color: "bg-emerald-100",
      icon: "trophy",
    },
    {
      title: "Closed Leads",
      value: dashboard.closed_leads.count.toString(),
      change: dashboard.closed_leads.change_pct !== null
        ? `${dashboard.closed_leads.change_pct > 0 ? '+' : ''}${dashboard.closed_leads.change_pct}%`
        : '0%',
      description: dashboard.closed_leads.label,
      color: "bg-cyan-100",
      icon: "check-circle",
    },
  ] : [];

  // Map API data to action cards
  const adminActions = dashboard ? [
    {
      title: "Unassigned Leads",
      value: dashboard.admin_action.unassigned_leads.toString(),
      action: "View leads →",
      color: "bg-yellow-100",
    },
    {
      title: "Not Contacted",
      value: dashboard.admin_action.not_contacted.toString(),
      action: "Reach out now →",
      color: "bg-blue-100",
    },
    {
      title: "Missed Follow-Ups",
      value: dashboard.admin_action.missed_followups.toString(),
      action: "Follow up now →",
      color: "bg-red-100",
      urgent: true,
    },
    {
      title: "Automation Failed",
      value: "2",
      action: "Review now →",
      color: "bg-orange-100",
    },
  ] : [];

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {isLoading ? (
          Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-[120px] rounded-lg" />
          ))
        ) : (
          stats.map((item) => (
            <StatCardPresenter key={item.title} {...item} />
          ))
        )}
      </div>

      {/* Action Required */}
      <div>
        <SectionHeadingPresenter title="Admin Action Required" />

        <div className="grid grid-cols-4 gap-4">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-[120px] rounded-lg" />
            ))
          ) : (
            adminActions.map((item) => (
              <ActionCardPresenter key={item.title} {...item} />
            ))
          )}
        </div>
      </div>

      {/* Leads Table */}
      <LeadListContainer />
    </div>
  );
}
