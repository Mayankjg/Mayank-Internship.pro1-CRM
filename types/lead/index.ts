// Lead Types
export interface Lead {
  id: number;
  name: string;
  email?: string;
  phone: string;
  status?: LeadStatus;
  source?: string;
  company?: string;
  notes?: string;
  createdAt?: Date;
  updatedAt?: Date;

  // Extended fields for CRM UI
  initials?: string;
  business?: string;
  sourceVariant?: string;
  stage?: string;
  stageVariant?: string;
  priority?: string;
  priorityVariant?: string;
  action?: string;
  actionDesc?: string;
  followUpDate?: string;
  followUpTime?: string;
  product?: string;
  productType?: string;
  assignedTo?: string;
  assignedInitials?: string;
  lastActivity?: string;
  activityNote?: string;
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
