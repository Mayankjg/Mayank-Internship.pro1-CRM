// UI-specific Deal type for the deals management interface
// This is separate from DealData in pipeline.api.ts which represents the API schema

export type DealStatus = "OPEN" | "WON" | "LOST";

export type DealStage = "New" | "Contacted" | "Proposal" | "Negotiation" | "Won" | "Lost";

export interface Deal {
  id: string;
  title: string;
  amount: number;
  contact: string;
  activity: string;
  stage: DealStage;
  status: DealStatus;
  lastUpdated: string;
  deleted: boolean;
}
