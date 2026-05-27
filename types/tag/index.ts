export interface Tag {
  id: string;
  name: string;
  color: string;
  description?: string;
  isWebhookTrigger: boolean;
  riskLevel?: "low" | "medium" | "high";
  usageCount: number;
  isActive: boolean;
  createdAt: string;
}

export type TagFormData = Pick<Tag, "name" | "color" | "description" | "isWebhookTrigger">;
