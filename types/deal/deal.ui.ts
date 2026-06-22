import type { DealData, DealListItem, DealListProductData, DealProductData, DealTagData } from "./deal.api";
import type { DealStage } from "./deal.constants";

// ─── UI deal product ──────────────────────────────────────────────────────────

export interface UIDealProduct {
  id:                 string;
  entity_type:        string;
  entity_id:          string;
  product_id:         string;
  product_name:       string;
  sku:                string;
  product_sku:        string;
  unit_price:         number | null;
  unit_price_default: number;
  catalogue_price:    number;
  currency:           string;
  product_currency:   string;
  billing_cycle:      string | null;
  is_recurring:       boolean;
  quantity:           number;
  override_price:     number | null;
  discount:           number;
  note:               string | null;
  created_at:         string;
  total_price:        number;
}

// ─── UI deal ──────────────────────────────────────────────────────────────────

export interface UIDeal {
  id:               string;
  organization_id:  string;
  lead_id:          string | null;
  lead_title:       string | null;
  assigned_to:      string | null;
  assigned_to_name: string | null;
  contact_id:       string | null;
  contact_name:     string | null;
  contact_email:    string | null;
  contact_phone:    string | null;
  contact_company:  string | null;
  contact_address:  string | null;
  contact_website:  string | null;
  contact_source:   string | null;
  contact_country_code: string | null;
  title:            string;
  stage:            DealStage;
  value:            number;           // parsed from string
  currency:         string;
  probability:      number;
  close_date:       string | null;
  won_at:           string | null;
  lost_at:          string | null;
  lost_reason:      string | null;
  priority:         string | null;
  notes:            string | null;
  meta:             Record<string, unknown> | null;
  created_at:       string;
  updated_at:       string;
  products:         UIDealProduct[];
  tags:             DealTagData[];
}

// ─── Mappers ──────────────────────────────────────────────────────────────────

function parseOptionalNumber(value: string | null | undefined): number | null {
  if (value == null || value === "") return null;
  const parsed = parseFloat(value);
  return Number.isNaN(parsed) ? null : parsed;
}

function isDealListProduct(p: DealProductData | DealListProductData): p is DealListProductData {
  return "product_sku" in p;
}

export function toUIDealProduct(p: DealProductData | DealListProductData): UIDealProduct {
  if (isDealListProduct(p)) {
    const unitPrice = parseOptionalNumber(p.unit_price);
    const cataloguePrice = parseFloat(p.catalogue_price);

    return {
      id:                 `${p.entity_id}:${p.product_id}`,
      entity_type:        "deal",
      entity_id:          p.entity_id,
      product_id:         p.product_id,
      product_name:       p.product_name,
      sku:                p.product_sku,
      product_sku:        p.product_sku,
      unit_price:         unitPrice,
      unit_price_default: cataloguePrice,
      catalogue_price:    cataloguePrice,
      currency:           p.product_currency,
      product_currency:   p.product_currency,
      billing_cycle:      null,
      is_recurring:       false,
      quantity:           parseFloat(p.quantity),
      override_price:     unitPrice,
      discount:           parseFloat(p.discount),
      note:               p.note,
      created_at:         "",
      total_price:        (unitPrice ?? cataloguePrice) * parseFloat(p.quantity),
    };
  }

  const unitPriceDefault = parseFloat(p.unit_price_default);
  const unitPrice = parseOptionalNumber(p.unit_price ?? p.override_price);

  return {
    id:                 p.id,
    entity_type:        p.entity_type,
    entity_id:          p.entity_id,
    product_id:         p.product_id,
    product_name:       p.product_name,
    sku:                p.sku,
    product_sku:        p.sku,
    unit_price:         unitPrice,
    unit_price_default: unitPriceDefault,
    catalogue_price:    unitPriceDefault,
    currency:           p.currency,
    product_currency:   p.currency,
    billing_cycle:      p.billing_cycle,
    is_recurring:       p.is_recurring === 1,
    quantity:           parseFloat(p.quantity),
    override_price:     unitPrice,
    discount:           parseFloat(p.discount),
    note:               p.note,
    created_at:         p.created_at,
    total_price:        parseFloat(p.total_price),
  };
}

export function toUIDeal(deal: DealData | DealListItem): UIDeal {
  const contact = "contact" in deal ? deal.contact ?? null : null;

  return {
    id:               deal.id,
    organization_id:  deal.organization_id,
    lead_id:          deal.lead_id,
    lead_title:       deal.lead_title,
    assigned_to:      deal.assigned_to,
    assigned_to_name: deal.assigned_to_name,
    contact_id:       deal.contact_id ?? contact?.id ?? null,
    contact_name:     deal.contact_name ?? contact?.full_name ?? null,
    contact_email:    deal.contact_email ?? contact?.email ?? null,
    contact_phone:    deal.contact_phone ?? contact?.phone ?? contact?.mobile ?? null,
    contact_company:  deal.contact_company ?? contact?.company ?? null,
    contact_address:  deal.contact_address ?? contact?.address ?? null,
    contact_website:  deal.contact_website ?? contact?.website ?? null,
    contact_source:   contact?.source ?? null,
    contact_country_code: contact?.country_code ?? null,
    title:            deal.title,
    stage:            deal.stage,
    value:            parseFloat(deal.value),
    currency:         deal.currency,
    probability:      deal.probability,
    close_date:       deal.close_date,
    won_at:           deal.won_at,
    lost_at:          deal.lost_at,
    lost_reason:      deal.lost_reason,
    priority:         deal.priority ?? null,
    notes:            deal.notes,
    meta:             deal.meta,
    created_at:       deal.created_at,
    updated_at:       deal.updated_at,
    products:         (deal.products ?? []).map(toUIDealProduct),
    tags:             "tags" in deal ? deal.tags ?? [] : [],
  };
}


