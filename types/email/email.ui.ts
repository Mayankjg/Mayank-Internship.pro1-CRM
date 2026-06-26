import type { EmailItem, EmailStatus } from "./email.api";

export interface UIEmail {
  id: string;
  from_email: string | null;
  to: string[];
  cc: string[];
  bcc: string[];
  subject: string;
  body: string;
  html_body: string | null;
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

function stripHtml(value: string): string {
  return value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export function toUIEmail(email: EmailItem): UIEmail {
  const body = email.body ?? email.text_body ?? (email.html_body ? stripHtml(email.html_body) : "");

  return {
    id: email.id,
    from_email: email.from_email ?? null,
    to: normalizeAddressList(email.to ?? email.to_emails),
    cc: normalizeAddressList(email.cc ?? email.cc_emails),
    bcc: normalizeAddressList(email.bcc ?? email.bcc_emails),
    subject: email.subject ?? "",
    body,
    html_body: email.html_body ?? null,
    status: email.status ?? "sent",
    failure_reason: email.failure_reason ?? email.error_message ?? null,
    sent_at: email.sent_at ?? null,
    created_at: email.created_at ?? null,
    lead_id: email.lead_id ?? null,
    contact_id: email.contact_id ?? null,
    deal_id: email.deal_id ?? null,
  };
}
