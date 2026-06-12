import type { DealApiData } from "./deal.api";

export type DealStatus = "OPEN" | "WON" | "LOST";

export interface Deal {
  id: string;
  title: string;
  amount: number;
  contact: string;
  contactId: string | null;
  activity: string;
  stage: string;
  stageId: string;
  status: DealStatus;
  lastUpdated: string;
  deleted: boolean;
}

export interface DealStageOption {
  id: string;
  name: string;
}

export const DEFAULT_DEAL_STAGES: DealStageOption[] = [
  { id: "new", name: "New" },
  { id: "proposal", name: "Proposal" },
  { id: "negotiation", name: "Negotiation" },
  { id: "won", name: "Won" },
  { id: "lost", name: "Lost" },
];

function getStageName(stage: DealApiData["stage"]): string {
  if (!stage) return "";
  if (typeof stage === "string") return stage;
  return stage.name || "";
}

function formatDealDate(value: string | null | undefined): string {
  if (!value) return "-";

  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function toDealStatus(status: DealApiData["status"]): DealStatus {
  return status.toUpperCase() as DealStatus;
}

export function toUIDeal(
  deal: DealApiData,
  stages: DealStageOption[] = DEFAULT_DEAL_STAGES
): Deal {
  const apiStageName = getStageName(deal.stage);
  const matchedStageByName = stages.find(
    (stage) => stage.name.toLowerCase() === apiStageName.toLowerCase()
  );
  const matchedStageById = deal.stage_id
    ? stages.find((stage) => String(stage.id) === String(deal.stage_id))
    : undefined;
  const resolvedStage = matchedStageByName || matchedStageById || stages[0];
  const contactName =
    deal.contact?.name ||
    deal.contact_name ||
    "-";

  return {
    id: deal.id ? String(deal.id) : "",
    title: deal.title,
    amount: Number(deal.value) || 0,
    contact: contactName,
    contactId: deal.contact_id ? String(deal.contact_id) : null,
    activity: deal.notes || "-",
    stage: resolvedStage?.name || apiStageName || "New",
    stageId: String(resolvedStage?.id || deal.stage_id || ""),
    status: toDealStatus(deal.status || "open"),
    lastUpdated: formatDealDate(deal.updated_at),
    deleted: false,
  };
}
