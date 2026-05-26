// Contact Types
export interface Contact {
  id: number;
  name: string;
  email: string;
  phone: string;
  company?: string;
  position?: string;
  notes?: string;
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
}

// API Response Types
export interface ContactListResponse {
  contacts: Contact[];
  total: number;
  page: number;
  limit: number;
}

export interface CreateContactPayload {
  name: string;
  email: string;
  phone: string;
  company?: string;
  position?: string;
  notes?: string;
  tags?: string[];
}

export interface UpdateContactPayload extends Partial<CreateContactPayload> {
  id: number;
}

// Filter Types
export interface ContactFilters {
  tags?: string[];
  company?: string[];
  search?: string;
  dateFrom?: Date;
  dateTo?: Date;
}
