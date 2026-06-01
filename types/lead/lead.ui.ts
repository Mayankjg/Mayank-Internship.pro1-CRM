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
  entity_id:       string;
  product_id:      string;
  product_name:    string;
  sku:             string;
  quantity:        number;         // parsed from string
  unit_price:      number | null;  // parsed from string or null
  discount:        number;         // parsed from string
  note:            string | null;
  catalogue_price: number;         // parsed from string
  currency:        string;
}

// ─── UI Lead with Products ────────────────────────────────────────────────────

export interface UILeadWithProducts extends UILead {
  products: UILeadProduct[];
}

/** Map LeadProductData → UILeadProduct */
export function toUILeadProduct(p: LeadProductData): UILeadProduct {
  return {
    entity_id:       p.entity_id,
    product_id:      p.product_id,
    product_name:    p.product_name,
    sku:             p.product_sku,
    quantity:        parseFloat(p.quantity),
    unit_price:      p.unit_price ? parseFloat(p.unit_price) : null,
    discount:        parseFloat(p.discount),
    note:            p.note,
    catalogue_price: parseFloat(p.catalogue_price),
    currency:        p.product_currency,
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