import { z } from "zod";
import { DEAL_STAGE } from "./deal.constants";

export const dealStageSchema = z.nativeEnum(DEAL_STAGE);

export const listDealsParamsSchema = z.object({
  page:        z.number().optional(),
  limit:       z.number().optional(),
  stage:       dealStageSchema.optional(),
  assigned_to: z.string().nullable().optional(),
  contact_id:  z.string().optional(),
  lead_id:     z.string().nullable().optional(),
  search:      z.string().optional(),
});

export const dealProductPayloadSchema = z.object({
  product_id: z.string().min(1),
  quantity:   z.number(),
  unit_price: z.number().optional(),
  discount:   z.number().optional(),
  note:       z.string().optional(),
});

export const createDealPayloadSchema = z.object({
  title:       z.string().min(1),
  lead_id:     z.string().nullable().optional(),
  contact_id:  z.string().nullable().optional(),
  assigned_to: z.string().nullable().optional(),
  stage:       dealStageSchema.optional(),
  value:       z.number().optional(),
  currency:    z.string().optional(),
  probability: z.number().min(0).max(100).optional(),
  priority:    z.string().optional(),
  close_date:  z.string().optional(),
  notes:       z.string().optional(),
  products:    z.array(dealProductPayloadSchema).optional(),
});

export const updateDealPayloadSchema = z.object({
  title:       z.string().optional(),
  contact_id:  z.string().nullable().optional(),
  assigned_to: z.string().nullable().optional(),
  value:       z.number().optional(),
  currency:    z.string().optional(),
  probability: z.number().min(0).max(100).optional(),
  priority:    z.string().optional(),
  close_date:  z.string().optional(),
  notes:       z.string().optional(),
  lost_reason: z.string().optional(),
});

export const changeDealStagePayloadSchema = z.object({
  stage: dealStageSchema,
});


export const createDealTaskPayloadSchema = z.object({
  title:       z.string().min(1),
  description: z.string().optional(),
  due_at:      z.string().optional(),
  priority:    z.string().optional(),
  assigned_to: z.string().nullable().optional(),
});

export const createDealReminderPayloadSchema = z.object({
  title:       z.string().min(1),
  description: z.string().optional(),
  remind_at:   z.string().optional(),
  assigned_to: z.string().nullable().optional(),
});

export const createDealNotePayloadSchema = z.object({
  content: z.string().min(1),
});

export const attachDealTagPayloadSchema = z.object({
  tag_id: z.string().min(1),
});

export const createDealProductPayloadSchema = dealProductPayloadSchema.partial({
  quantity: true,
});

