import { LeadListContainer } from "@/components/leads";

export default function LeadsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2">Leads</h2>
        <p className="text-gray-600">
          Manage and track your sales leads. This is where you'll see all your potential customers.
        </p>
      </div>

      <LeadListContainer />
    </div>
  );
}
