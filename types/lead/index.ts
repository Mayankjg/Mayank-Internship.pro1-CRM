// Lead Types
export interface Lead {
  id: number;
  name: string;
  email: string;
  phone: string;
  status: LeadStatus;
  source?: string;
  company?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type LeadStatus = "new" | "contacted" | "qualified" | "converted" | "lost";

// API Response Types
export interface LeadListResponse {
  leads: Lead[];
  total: number;
  page: number;
  limit: number;
}

export interface CreateLeadPayload {
  name: string;
  email: string;
  phone: string;
  status?: LeadStatus;
  source?: string;
  company?: string;
  notes?: string;
}

export interface UpdateLeadPayload extends Partial<CreateLeadPayload> {
  id: number;
}

// Filter Types
export interface LeadFilters {
  status?: LeadStatus[];
  source?: string[];
  search?: string;
  dateFrom?: Date;
  dateTo?: Date;
}

// UI Types
export interface LeadUI extends Lead {
  statusLabel: string;
  statusColor: string;
}
