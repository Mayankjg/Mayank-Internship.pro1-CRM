import type { LeadData, LeadWithProductsData, LeadProductData } from "./lead.api";
import type { LeadStatus } from "./lead.constants";

/**
 * UI-layer lead — what components and stores work with after normalisation.
 */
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
  score:            number | null;
  source:           string | null;
  budget:           number | null;    // parsed from string
  currency:         string | null;
  expected_close:   string | null;
  notes:            string | null;
  meta:             Record<string, unknown> | null;
}

// ─── UI Lead Product ──────────────────────────────────────────────────────────
// All string prices parsed to numbers

export interface UILeadProduct {
  id:                 string;
  entity_type:        string;
  entity_id:          string;
  product_id:         string;
  product_name:       string;
  sku:                string;
  unit_price_default: number;         // parsed from string
  currency:           string;
  billing_cycle:      string | null;
  is_recurring:       boolean;        // normalised from 0 | 1
  quantity:           number;         // parsed from string
  override_price:     number | null;  // parsed from string or null
  discount:           number | null;  // parsed from string or null
  note:               string | null;
  created_at:         string;
  total_price:        number;         // parsed from string
}

// ─── UI Lead with Products ────────────────────────────────────────────────────

export interface UILeadWithProducts extends UILead {
  products: UILeadProduct[];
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

/** Map LeadData → UILead */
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
    score:            lead.score,
    source:           lead.source,
    budget:           lead.budget ? parseFloat(lead.budget) : null,
    currency:         lead.currency,
    expected_close:   lead.expected_close,
    notes:            lead.notes,
    meta:             lead.meta,
  };
}

/** Map LeadWithProductsData → UILeadWithProducts */
export function toUILeadWithProducts(lead: LeadWithProductsData): UILeadWithProducts {
  return {
    ...toUILead(lead),
    products: lead.products.map(toUILeadProduct),
  };
}