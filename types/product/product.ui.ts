import type { ProductData } from "./product.api";

/**
 * UI-layer product — what components and stores work with after normalisation.
 */
export interface UIProduct {
  id:              string;
  organization_id: string;
  category_id:     string | null;
  category_name:   string | null;
  sku:             string;
  name:            string;
  description:     string | null;
  price:           number;          // parsed from string
  currency:        string;
  unit:            string | null;
  tax_rate:        number;          // parsed from string
  is_recurring:    boolean;         // normalised from 0 | 1
  billing_cycle:   string | null;
  trial_days:      number | null;
  stock_qty:       number | null;
  image_url:       string | null;
  meta:            Record<string, unknown> | null;
  is_active:       boolean;         // normalised from 0 | 1
  created_at:      string;
  updated_at:      string;
}

/** Map ProductData → UIProduct */
export function toUIProduct(product: ProductData): UIProduct {
  return {
    id:              product.id,
    organization_id: product.organization_id,
    category_id:     product.category_id,
    category_name:   product.category_name,
    sku:             product.sku,
    name:            product.name,
    description:     product.description,
    price:           parseFloat(product.price),
    currency:        product.currency,
    unit:            product.unit,
    tax_rate:        parseFloat(product.tax_rate),
    is_recurring:    product.is_recurring === 1,
    billing_cycle:   product.billing_cycle,
    trial_days:      product.trial_days,
    stock_qty:       product.stock_qty,
    image_url:       product.image_url,
    meta:            product.meta,
    is_active:       product.is_active === 1,
    created_at:      product.created_at,
    updated_at:      product.updated_at,
  };
}