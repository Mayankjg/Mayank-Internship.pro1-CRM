// ─── Lead Status ──────────────────────────────────────────────────────────────

export const LEAD_STATUS = {
  NEW:        "new",
  CONTACTED:  "contacted",
  QUALIFIED:  "qualified",
  UNQUALIFIED:"unqualified",
  CONVERTED:  "converted",
  LOST:       "lost",
} as const;

export type LeadStatus = (typeof LEAD_STATUS)[keyof typeof LEAD_STATUS];

// Status display labels
const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  [LEAD_STATUS.NEW]:         "New",
  [LEAD_STATUS.CONTACTED]:   "Contacted",
  [LEAD_STATUS.QUALIFIED]:   "Qualified",
  [LEAD_STATUS.UNQUALIFIED]: "Unqualified",
  [LEAD_STATUS.CONVERTED]:   "Converted",
  [LEAD_STATUS.LOST]:        "Lost",
};

// Status badge variants
const LEAD_STATUS_VARIANTS: Record<LeadStatus, "green" | "blue" | "purple" | "gray" | "red"> = {
  [LEAD_STATUS.NEW]:         "green",
  [LEAD_STATUS.CONTACTED]:   "blue",
  [LEAD_STATUS.QUALIFIED]:   "purple",
  [LEAD_STATUS.UNQUALIFIED]: "gray",
  [LEAD_STATUS.CONVERTED]:   "green",
  [LEAD_STATUS.LOST]:        "red",
};

// ─── Lead Priority ────────────────────────────────────────────────────────────

export const LEAD_PRIORITY = {
  COLD: "cold",
  WARM: "warm",
  HOT:  "hot",
} as const;

export type LeadPriority = (typeof LEAD_PRIORITY)[keyof typeof LEAD_PRIORITY];

// UI-friendly priority labels (capitalized for display)
export type LeadPriorityLabel = "Cold" | "Warm" | "Hot";

const LEAD_PRIORITY_LABELS: Record<LeadPriority, LeadPriorityLabel> = {
  [LEAD_PRIORITY.COLD]: "Cold",
  [LEAD_PRIORITY.WARM]: "Warm",
  [LEAD_PRIORITY.HOT]:  "Hot",
};

// ─── Lead Source ──────────────────────────────────────────────────────────────

export const LEAD_SOURCE = {
  UNKNOWN:      "Unknown",
  WEBSITE:      "Website",
  REFERRAL:     "Referral",
  FACEBOOK_ADS: "Facebook Ads",
  GOOGLE_ADS:   "Google Ads",
  WHATSAPP:     "WhatsApp",
  COLD_CALL:    "Cold Call",
} as const;

export type LeadSource = (typeof LEAD_SOURCE)[keyof typeof LEAD_SOURCE];

// ─── UI Option Arrays (Auto-generated) ────────────────────────────────────────

// Generate stage options from LEAD_STATUS
export const LEAD_STAGE_OPTIONS = Object.values(LEAD_STATUS).map((status) => ({
  value: status,
  label: LEAD_STATUS_LABELS[status],
}));

// Generate stage options with badge variants
export const LEAD_STAGE_OPTIONS_WITH_VARIANTS = Object.values(LEAD_STATUS).map((status) => ({
  value: status,
  label: LEAD_STATUS_LABELS[status],
  variant: LEAD_STATUS_VARIANTS[status],
}));

// Generate priority options from LEAD_PRIORITY
export const LEAD_PRIORITY_OPTIONS = Object.values(LEAD_PRIORITY).map((priority) => ({
  value: LEAD_PRIORITY_LABELS[priority],
  label: LEAD_PRIORITY_LABELS[priority],
}));

// Generate source options from LEAD_SOURCE
export const LEAD_SOURCE_OPTIONS = Object.values(LEAD_SOURCE).map((source) => ({
  value: source,
  label: source,
}));