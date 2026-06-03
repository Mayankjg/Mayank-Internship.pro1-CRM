import type {
  LeadData,
  LeadListItem,
  LeadListProductData,
  LeadProductData,
  LeadWithProductsData,
  LeadDetailData,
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
  meta:             Record<string, unknown> | null;
  created_at:       string;           
  updated_at:       string;           
}

// ─── UI lead list product (lighter) ──────────────────────────────────────────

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
  billing_cycle:      string | null;
  is_recurring:       boolean;
  quantity:           number;
  override_price:     number | null;
  discount:           number | null;
  note:               string | null;
  created_at:         string;
  total_price:        number;
}

// ─── UI lead with full products (create / update) ────────────────────────────

export interface UILeadWithProducts extends UILead {
  products: UILeadProduct[];
}

// ─── UI lead detail (get by id) ───────────────────────────────────────────────

export interface UILeadDetail extends UILeadWithProducts {
  tags:                Record<string, unknown>[];
  activities:          Record<string, unknown>[];
  activity_pagination: PaginationData;
}

// ─── Mappers ──────────────────────────────────────────────────────────────────

/** Map LeadData base fields → UILead */
export function toUILead(lead: LeadData): UILead {
  return {
    id:               lead.id,
    organization_id:  lead.organization_id,
    contact_id:       lead.contact_id,
    contact_name:     lead.contact_name,
    contact_email:    lead.contact_email,
    contact_company:  lead.contact_company,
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
    created_at:       lead.created_at,
    updated_at:       lead.updated_at,
  };
}

/** Map LeadListProductData → UILeadListProduct */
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

/** Map LeadListItem (from list) → UILeadListItem */
export function toUILeadListItem(lead: LeadListItem): UILeadListItem {
  return {
    ...toUILead(lead),
    products: lead.products.map(toUILeadListProduct),
  };
}

/** Map LeadProductData → UILeadProduct */
export function toUILeadProduct(p: LeadProductData): UILeadProduct {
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
    override_price:     p.override_price ? parseFloat(p.override_price) : null,
    discount:           p.discount ? parseFloat(p.discount) : null,
    note:               p.note,
    created_at:         p.created_at,
    total_price:        parseFloat(p.total_price),
  };
}

/** Map LeadWithProductsData (create / update) → UILeadWithProducts */
export function toUILeadWithProducts(lead: LeadWithProductsData): UILeadWithProducts {
  return {
    ...toUILead(lead),
    products: lead.products.map(toUILeadProduct),
  };
}

/** Map LeadDetailData (get by id) → UILeadDetail */
export function toUILeadDetail(lead: LeadDetailData): UILeadDetail {
  return {
    ...toUILeadWithProducts(lead),
    tags:                lead.tags,
    activities:          lead.activities,
    activity_pagination: lead.activity_pagination,
  };
}