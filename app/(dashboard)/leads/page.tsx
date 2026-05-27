import { LeadListContainer } from "@/components/leads";
import { StatCard, ActionCard, SectionHeading } from "@/components/shared";
import { stats, adminActions } from "@/mocks";

export default function LeadsPage() {
  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {stats.map((item) => (
          <StatCard key={item.title} {...item} />
        ))}
      </div>

      {/* Action Required */}
      <div>
        <SectionHeading title="Admin Action Required" />

        <div className="grid grid-cols-4 gap-4">
          {adminActions.map((item) => (
            <ActionCard key={item.title} {...item} />
          ))}
        </div>
      </div>

      {/* Leads Table */}
      <LeadListContainer />
    </div>
  );
}
