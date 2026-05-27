"use client";

const TABS = [
  "All",
  "New",
  "Unassigned",
  "Today",
  "Missed",
  "Hot",
  "Demo Scheduled",
  "Won",
  "Lost",
];

export interface LeadTabsPresenterProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function LeadTabsPresenter({
  activeTab,
  onTabChange,
}: LeadTabsPresenterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {TABS.map((tab) => (
        <button
          key={tab}
          onClick={() => onTabChange(tab)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
            activeTab === tab
              ? "bg-[#00b87a] text-white"
              : "bg-white text-[#7a84a0] border border-[#e2e6f0] hover:bg-[#f4f6fb]"
          }`}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}
