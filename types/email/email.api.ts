import type { PaginationData } from "../common";

export type EmailStatus = "sent" | "failed" | "pending" | "draft";

export interface EmailItem {
  id: string;
  organization_id?: string | null;
  sent_by?: string | null;
  sent_by_name?: string | null;
  provider?: string | null;
  ses_message_id?: string | null;
  from_email?: string | null;
  to?: string[] | string;
  cc?: string[] | string | null;
  bcc?: string[] | string | null;
  to_emails?: string[] | string | null;
  cc_emails?: string[] | string | null;
  bcc_emails?: string[] | string | null;
  reply_to_emails?: string[] | string | null;
  subject: string;
  body?: string | null;
  html_body?: string | null;
  text_body?: string | null;
  status: EmailStatus | string;
  failure_reason?: string | null;
  error_message?: string | null;
  metadata?: Record<string, unknown> | null;
  sent_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  lead_id?: string | null;
  contact_id?: string | null;
  deal_id?: string | null;
}

export interface ListEmailsData {
  emails?: EmailItem[];
  mails?: EmailItem[];
  rows?: EmailItem[];
  pagination?: PaginationData | null;
}

export interface SendEmailData {
  email?: EmailItem;
  mail?: EmailItem;
}

export interface GetEmailData {
  email?: EmailItem;
  mail?: EmailItem;
}
