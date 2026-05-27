import {
  LeadListContainer,
  StatCardPresenter,
  ActionCardPresenter,
  SectionHeadingPresenter,
} from "@/components/leads";
import { stats, adminActions } from "@/mocks";

export default function LeadsPage() {
  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {stats.map((item) => (
          <StatCardPresenter key={item.title} {...item} />
        ))}
      </div>

      {/* Action Required */}
      <div>
        <SectionHeadingPresenter title="Admin Action Required" />

        <div className="grid grid-cols-4 gap-4">
          {adminActions.map((item) => (
            <ActionCardPresenter key={item.title} {...item} />
          ))}
        </div>
      </div>

      {/* Leads Table */}
      <LeadListContainer />
    </div>
  );
}
