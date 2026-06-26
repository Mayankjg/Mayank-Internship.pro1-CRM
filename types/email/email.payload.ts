export interface ListEmailsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  folder?: "inbox" | "sent";
}

export interface EmailAttachmentPayload {
  filename: string;
  content_type: string;
  content: string;
}

export interface SendEmailPayload {
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  body: string;
  html?: string;
  attachments?: File[];
  lead_id?: string;
  contact_id?: string;
  deal_id?: string;
}


