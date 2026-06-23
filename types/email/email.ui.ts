import type { EmailItem, EmailStatus } from "./email.api";

export interface UIEmail {
  id: string;
  to: string[];
  cc: string[];
  bcc: string[];
  subject: string;
  body: string;
  status: EmailStatus | string;
  failure_reason: string | null;
  sent_at: string | null;
  created_at: string | null;
  lead_id: string | null;
  contact_id: string | null;
  deal_id: string | null;
}

function normalizeAddressList(value: string[] | string | null | undefined): string[] {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (!value) return [];
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function toUIEmail(email: EmailItem): UIEmail {
  return {
    id: email.id,
    to: normalizeAddressList(email.to),
    cc: normalizeAddressList(email.cc),
    bcc: normalizeAddressList(email.bcc),
    subject: email.subject ?? "",
    body: email.body ?? "",
    status: email.status ?? "sent",
    failure_reason: email.failure_reason ?? null,
    sent_at: email.sent_at ?? null,
    created_at: email.created_at ?? null,
    lead_id: email.lead_id ?? null,
    contact_id: email.contact_id ?? null,
    deal_id: email.deal_id ?? null,
  };
}
