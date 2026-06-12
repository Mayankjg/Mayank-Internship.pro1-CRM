export const DEAL_STAGE = {
  NEW:         "new",
  PROPOSAL:    "proposal",
  NEGOTIATION: "negotiation",
  WON:         "won",
  LOST:        "lost",
} as const;

export type DealStage = (typeof DEAL_STAGE)[keyof typeof DEAL_STAGE];

export const DEAL_STAGES = [
  DEAL_STAGE.NEW,
  DEAL_STAGE.PROPOSAL,
  DEAL_STAGE.NEGOTIATION,
  DEAL_STAGE.WON,
  DEAL_STAGE.LOST,
] as const satisfies readonly DealStage[];

export const DEAL_STAGE_LABELS: Record<DealStage, string> = {
  [DEAL_STAGE.NEW]:         "New",
  [DEAL_STAGE.PROPOSAL]:    "Proposal",
  [DEAL_STAGE.NEGOTIATION]: "Negotiation",
  [DEAL_STAGE.WON]:         "Won",
  [DEAL_STAGE.LOST]:        "Lost",
};

export const DEAL_TAB = {
  ALL:         "All",
  NEW:         DEAL_STAGE_LABELS[DEAL_STAGE.NEW],
  PROPOSAL:    DEAL_STAGE_LABELS[DEAL_STAGE.PROPOSAL],
  NEGOTIATION: DEAL_STAGE_LABELS[DEAL_STAGE.NEGOTIATION],
  WON:         DEAL_STAGE_LABELS[DEAL_STAGE.WON],
  LOST:        DEAL_STAGE_LABELS[DEAL_STAGE.LOST],
} as const;

export const DEAL_TABS = [
  DEAL_TAB.ALL,
  DEAL_TAB.NEW,
  DEAL_TAB.PROPOSAL,
  DEAL_TAB.NEGOTIATION,
  DEAL_TAB.WON,
  DEAL_TAB.LOST,
] as const;

export type DealTab = (typeof DEAL_TABS)[number];

export const DEAL_TAB_STAGE: Record<DealTab, DealStage | null> = {
  [DEAL_TAB.ALL]:         null,
  [DEAL_TAB.NEW]:         DEAL_STAGE.NEW,
  [DEAL_TAB.PROPOSAL]:    DEAL_STAGE.PROPOSAL,
  [DEAL_TAB.NEGOTIATION]: DEAL_STAGE.NEGOTIATION,
  [DEAL_TAB.WON]:         DEAL_STAGE.WON,
  [DEAL_TAB.LOST]:        DEAL_STAGE.LOST,
};
