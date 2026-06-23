import type { PaginationData } from "../common";

export type EmailStatus = "sent" | "failed" | "pending" | "draft";

export interface EmailItem {
  id: string;
  to: string[] | string;
  cc?: string[] | string | null;
  bcc?: string[] | string | null;
  subject: string;
  body?: string | null;
  status: EmailStatus | string;
  failure_reason?: string | null;
  sent_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  lead_id?: string | null;
  contact_id?: string | null;
  deal_id?: string | null;
}

export interface ListEmailsData {
  emails?: EmailItem[];
  rows?: EmailItem[];
  pagination?: PaginationData | null;
}

export interface SendEmailData {
  email?: EmailItem;
}
