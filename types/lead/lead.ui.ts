import type {
  LeadData,
  LeadListItem,
  LeadListProductData,
  LeadProductData,
  LeadWithProductsData,
  LeadDetailData,
  LeadActivityData,
  LeadNoteData,
  LeadReminderData,
  LeadTaskData,
  LeadTagData,
} from "./lead.api";
import type { PaginationData } from "@/types/common";
import type { LeadStatus } from "./lead.constants";

// ─── Base UI lead ─────────────────────────────────────────────────────────────

export interface UILead {
  id:               string;
  organization_id:  string;
  contact_id:       string;
  contact_name:     string | null;
  contact_email:    string | null;
  contact_company:  string | null;
  contact_phone:    string | null;
  contact_website:  string | null;
  assigned_to:      string | null;
  assigned_to_name: string | null;
  title:            string;
  status:           LeadStatus;
  priority:         string | null;
  score:            number | null;
  source:           string | null;
  budget:           number | null;
  currency:         string | null;
  expected_close:   string | null;
  notes:            string | null;
  meta:             Record<string, string> | null;
  voided_at:        string | null;
  voided_by:        string | null;
  void_reason:      string | null;
  can_take_back:    boolean;
  created_at:       string;
  updated_at:       string;
}

// ─── UI lead tag ──────────────────────────────────────────────────────────────

export interface UILeadTag {
  id:          string;
  name:        string;
  slug:        string;
  description: string | null;
  color:       string;
}

// ─── UI lead list product ─────────────────────────────────────────────────────

export interface UILeadListProduct {
  entity_id:        string;
  product_id:       string;
  product_name:     string;
  product_sku:      string;
  quantity:         number;
  unit_price:       number | null;
  catalogue_price:  number;
  discount:         number;
  note:             string | null;
  product_currency: string;
}

// ─── UI lead list item ────────────────────────────────────────────────────────

export interface UILeadListItem extends UILead {
  products: UILeadListProduct[];
}

// ─── UI lead full product ─────────────────────────────────────────────────────

export interface UILeadProduct {
  id:                 string;
  entity_type:        string;
  entity_id:          string;
  product_id:         string;
  product_name:       string;
  sku:                string;
  unit_price_default: number;
  currency:           string;
  billing_cycle:      string;
  is_recurring:       boolean;
  quantity:           number;
  unit_price:         number | null;
  discount:           number;
  note:               string | null;
  created_at:         string;
  total_price:        number;
}

// ─── UI lead with full products ───────────────────────────────────────────────

export interface UILeadWithProducts extends UILead {
  products: UILeadProduct[];
}

// ─── UI lead activity ─────────────────────────────────────────────────────────

export interface UILeadActivity {
  id:                  string;
  action:              string;
  description:         string;
  metadata:            Record<string, unknown>;
  created_at:          string;
  performed_by:        string;
  performed_by_name:   string;
  performed_by_avatar: string | null;
}

// ─── UI lead note ─────────────────────────────────────────────────────────────

export interface UILeadNote {
  id:              string;
  organization_id: string;
  lead_id:         string;
  lead_title:      string;
  content:         string;
  created_by:      string;
  created_by_name: string;
  created_at:      string;
  updated_at:      string;
}

// ─── UI lead reminder ─────────────────────────────────────────────────────────

export interface UILeadReminder {
  id:               string;
  organization_id:  string;
  lead_id:          string;
  lead_title:       string;
  title:            string;
  description:      string | null;
  remind_at:        string;
  status:           string;
  assigned_to:      string | null;
  assigned_to_name: string | null;
  created_by:       string;
  created_by_name:  string;
  completed_at:     string | null;
  created_at:       string;
  updated_at:       string;
}

// ─── UI lead task ─────────────────────────────────────────────────────────────

export interface UILeadTask {
  id:               string;
  organization_id:  string;
  lead_id:          string;
  lead_title:       string;
  title:            string;
  description:      string | null;
  due_at:           string | null;
  priority:         string;
  status:           string;
  assigned_to:      string | null;
  assigned_to_name: string | null;
  created_by:       string;
  created_by_name:  string;
  completed_at:     string | null;
  created_at:       string;
  updated_at:       string;
}

// ─── UI lead detail ───────────────────────────────────────────────────────────

export interface UILeadDetail extends Omit<UILeadWithProducts, "notes"> {
  notes:               UILeadNote[];
  tags:                UILeadTag[];
  reminders:           UILeadReminder[];
  tasks:               UILeadTask[];
  activities:          UILeadActivity[];
  activity_pagination: PaginationData;
}

// ─── Mappers ──────────────────────────────────────────────────────────────────

export function toUILead(lead: LeadData): UILead {
  return {
    id:               lead.id,
    organization_id:  lead.organization_id,
    contact_id:       lead.contact_id,
    contact_name:     lead.contact_name,
    contact_email:    lead.contact_email,
    contact_company:  lead.contact_company,
    contact_phone:    lead.contact_phone,
    contact_website:  lead.contact_website,
    assigned_to:      lead.assigned_to,
    assigned_to_name: lead.assigned_to_name,
    title:            lead.title,
    status:           lead.status,
    priority:         lead.priority,
    score:            lead.score,
    source:           lead.source,
    budget:           lead.budget ? parseFloat(lead.budget) : null,
    currency:         lead.currency,
    expected_close:   lead.expected_close,
    notes:            lead.notes,
    meta:             lead.meta,
    voided_at:        lead.voided_at,
    voided_by:        lead.voided_by,
    void_reason:      lead.void_reason,
    can_take_back:    lead.can_take_back ?? false,
    created_at:       lead.created_at,
    updated_at:       lead.updated_at,
  };
}

export function toUILeadTag(t: LeadTagData): UILeadTag {
  return {
    id:          t.id,
    name:        t.name,
    slug:        t.slug,
    description: t.description,
    color:       t.color,
  };
}

export function toUILeadListProduct(p: LeadListProductData): UILeadListProduct {
  return {
    entity_id:        p.entity_id,
    product_id:       p.product_id,
    product_name:     p.product_name,
    product_sku:      p.product_sku,
    quantity:         parseFloat(p.quantity),
    unit_price:       p.unit_price ? parseFloat(p.unit_price) : null,
    catalogue_price:  parseFloat(p.catalogue_price),
    discount:         parseFloat(p.discount),
    note:             p.note,
    product_currency: p.product_currency,
  };
}

export function toUILeadListItem(lead: LeadListItem): UILeadListItem {
  return {
    ...toUILead(lead),
    products: (lead.products || []).map(toUILeadListProduct),
  };
}

export function toUILeadProduct(p: LeadProductData): UILeadProduct {
  const unitPrice = p.unit_price ?? p.override_price ?? null;

  return {
    id:                 p.id,
    entity_type:        p.entity_type,
    entity_id:          p.entity_id,
    product_id:         p.product_id,
    product_name:       p.product_name,
    sku:                p.sku,
    unit_price_default: parseFloat(p.unit_price_default),
    currency:           p.currency,
    billing_cycle:      p.billing_cycle,
    is_recurring:       p.is_recurring === 1,
    quantity:           parseFloat(p.quantity),
    unit_price:         unitPrice ? parseFloat(unitPrice) : null,
    discount:           parseFloat(p.discount),
    note:               p.note,
    created_at:         p.created_at,
    total_price:        parseFloat(p.total_price),
  };
}

export function toUILeadWithProducts(lead: LeadWithProductsData): UILeadWithProducts {
  return {
    ...toUILead(lead),
    products: (lead.products || []).map(toUILeadProduct),
  };
}

export function toUILeadActivity(a: LeadActivityData): UILeadActivity {
  return {
    id:                  a.id,
    action:              a.action,
    description:         a.description,
    metadata:            a.metadata,
    created_at:          a.created_at,
    performed_by:        a.performed_by,
    performed_by_name:   a.performed_by_name,
    performed_by_avatar: a.performed_by_avatar,
  };
}

export function toUILeadNote(n: LeadNoteData): UILeadNote {
  return {
    id:              n.id,
    organization_id: n.organization_id,
    lead_id:         n.lead_id,
    lead_title:      n.lead_title,
    content:         n.content,
    created_by:      n.created_by,
    created_by_name: n.created_by_name,
    created_at:      n.created_at,
    updated_at:      n.updated_at,
  };
}

export function toUILeadReminder(r: LeadReminderData): UILeadReminder {
  return {
    id:               r.id,
    organization_id:  r.organization_id,
    lead_id:          r.lead_id,
    lead_title:       r.lead_title,
    title:            r.title,
    description:      r.description,
    remind_at:        r.remind_at,
    status:           r.status,
    assigned_to:      r.assigned_to,
    assigned_to_name: r.assigned_to_name,
    created_by:       r.created_by,
    created_by_name:  r.created_by_name,
    completed_at:     r.completed_at,
    created_at:       r.created_at,
    updated_at:       r.updated_at,
  };
}

export function toUILeadTask(t: LeadTaskData): UILeadTask {
  return {
    id:               t.id,
    organization_id:  t.organization_id,
    lead_id:          t.lead_id,
    lead_title:       t.lead_title,
    title:            t.title,
    description:      t.description,
    due_at:           t.due_at,
    priority:         t.priority,
    status:           t.status,
    assigned_to:      t.assigned_to,
    assigned_to_name: t.assigned_to_name,
    created_by:       t.created_by,
    created_by_name:  t.created_by_name,
    completed_at:     t.completed_at,
    created_at:       t.created_at,
    updated_at:       t.updated_at,
  };
}

const DEFAULT_PAGINATION: PaginationData = {
  total: 0, page: 1, limit: 25, total_pages: 1, has_next: false, has_prev: false,
};

export function toUILeadDetail(lead: LeadDetailData): UILeadDetail {
  // notes override — cast to bypass TS conflict between string|null and LeadNoteData[]
  const base = toUILeadWithProducts({ ...lead, notes: null } as LeadWithProductsData);

  // reminders — API returns either flat array or { rows, total }
  const reminders = Array.isArray(lead.reminders)
    ? lead.reminders
    : (lead.reminders?.rows ?? []);

  return {
    ...base,
    notes:               (lead.notes || []).map(toUILeadNote),
    tags:                (lead.tags || []).map(toUILeadTag),
    reminders:           reminders.map(toUILeadReminder),
    tasks:               (lead.tasks?.rows || []).map(toUILeadTask),
    activities:          (lead.activities || []).map(toUILeadActivity),
    activity_pagination: lead.activity_pagination ?? DEFAULT_PAGINATION,
  };
}
