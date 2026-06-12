export const DEAL_STAGE = {
  NEW:          "new",
  CONTACTED:    "contacted",
  QUALIFIED:    "qualified",
  PROPOSAL:     "proposal",
  NEGOTIATION:  "negotiation",
  WON:          "won",
  LOST:         "lost",
} as const;

export type DealStage = (typeof DEAL_STAGE)[keyof typeof DEAL_STAGE];