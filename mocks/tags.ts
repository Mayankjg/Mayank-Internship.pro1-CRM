import type { Tag } from "@/types/tag";

export const TAG_COLORS = [
  "#ef4444", // red
  "#f97316", // orange
  "#f59e0b", // amber
  "#22c55e", // green
  "#06b6d4", // cyan
  "#3b82f6", // blue
  "#6366f1", // indigo
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#64748b", // slate
];

export const sampleTags: Tag[] = [
  {
    id: "1",
    name: "Hot Lead",
    color: "#ef4444",
    description: "High priority leads requiring immediate attention",
    isWebhookTrigger: true,
    riskLevel: "high",
    usageCount: 45,
    isActive: true,
    createdAt: "2024-01-15T10:30:00Z",
  },
  {
    id: "2",
    name: "VIP Customer",
    color: "#f59e0b",
    description: "Premium customers with high lifetime value",
    isWebhookTrigger: false,
    riskLevel: "low",
    usageCount: 23,
    isActive: true,
    createdAt: "2024-01-20T14:45:00Z",
  },
  {
    id: "3",
    name: "Follow Up",
    color: "#3b82f6",
    description: "Contacts that need follow-up communication",
    isWebhookTrigger: true,
    riskLevel: "medium",
    usageCount: 67,
    isActive: true,
    createdAt: "2024-02-01T09:15:00Z",
  },
  {
    id: "4",
    name: "New Inquiry",
    color: "#22c55e",
    description: "Fresh inquiries from website or social media",
    isWebhookTrigger: false,
    riskLevel: "low",
    usageCount: 89,
    isActive: true,
    createdAt: "2024-02-10T11:00:00Z",
  },
  {
    id: "5",
    name: "Churned",
    color: "#64748b",
    description: "Customers who have stopped using our services",
    isWebhookTrigger: false,
    riskLevel: "high",
    usageCount: 12,
    isActive: true,
    createdAt: "2024-02-15T16:30:00Z",
  },
  {
    id: "6",
    name: "Referral",
    color: "#8b5cf6",
    description: "Leads from customer referrals",
    isWebhookTrigger: true,
    riskLevel: "low",
    usageCount: 34,
    isActive: true,
    createdAt: "2024-02-20T08:45:00Z",
  },
  {
    id: "7",
    name: "Enterprise",
    color: "#6366f1",
    description: "Large enterprise accounts",
    isWebhookTrigger: false,
    riskLevel: "medium",
    usageCount: 8,
    isActive: true,
    createdAt: "2024-03-01T13:20:00Z",
  },
  {
    id: "8",
    name: "Inactive",
    color: "#64748b",
    description: "Contacts with no recent activity",
    isWebhookTrigger: false,
    riskLevel: "low",
    usageCount: 156,
    isActive: false,
    createdAt: "2024-03-05T10:00:00Z",
  },
];
