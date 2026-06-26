export interface ListEmailsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}

export interface SendEmailPayload {
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  body: string;
  html?: string;
  lead_id?: string;
  contact_id?: string;
  deal_id?: string;
}


