import { z } from "zod";
import { LEAD_STATUS } from "./lead.constants";

export const leadStatusSchema = z.nativeEnum(LEAD_STATUS);

export const listLeadsParamsSchema = z.object({
  page:           z.number().optional(),
  limit:          z.number().optional(),
  search:         z.string().optional(),
  tab:            z.string().optional(),
  source:         z.string().optional(),
  status:         z.string().optional(),
  priority:       z.string().optional(),
  product_id:     z.string().optional(),
  assigned_to:    z.string().optional(),
  follow_up_date: z.string().optional(),
  follow_up_from: z.string().optional(),
  follow_up_to:   z.string().optional(),
});

export const leadContactPayloadSchema = z.object({
  first_name: z.string().min(1),
  last_name:  z.string().min(1),
  email:      z.string().optional(),
  phone:      z.string().optional(),
  mobile:     z.string().optional(),
  company:    z.string().optional(),
  job_title:  z.string().optional(),
  source:     z.string().optional(),
});

export const leadProductPayloadSchema = z.object({
  product_id:  z.string().min(1),
  quantity:    z.number(),
  unit_price:  z.number().optional(),
  discount:    z.number().optional(),
  note:        z.string().optional(),
});

export const createLeadPayloadSchema = z.object({
  title:           z.string().min(1),
  contact:         leadContactPayloadSchema,
  assigned_to:     z.string().optional(),
  status:          leadStatusSchema.optional(),
  score:           z.number().optional(),
  source:          z.string().optional(),
  budget:          z.number().optional(),
  currency:        z.string().optional(),
  expected_close:  z.string().optional(),
  notes:           z.string().optional(),
  meta:            z.record(z.unknown()).optional(),
  transfer_reason: z.string().optional(),
  transfer_note:   z.string().optional(),
  products:        z.array(leadProductPayloadSchema).optional(),
});

export const leadCreateFormProductSchema = z.object({
  product_id: z.string(),
  quantity:   z.coerce.number().min(1, "Quantity must be at least 1"),
  unit_price: z.string().refine((value) => value === "" || Number(value) >= 0, "Unit price must be 0 or more"),
  discount:   z.string().refine((value) => value === "" || (Number(value) >= 0 && Number(value) <= 100), "Discount must be between 0 and 100"),
  note:       z.string(),
}).refine((product) => product.product_id.trim().length > 0, {
  path: ["product_id"],
  message: "Select a product",
});

export const leadCreateFormSchema = z.object({
  formTitle:         z.string().trim().min(1, "Lead title is required"),
  formStatus:        z.union([leadStatusSchema, z.literal("")]),
  formScore:         z.string(),
  formSource:        z.string(),
  formBudget:        z.string().refine((value) => value === "" || Number(value) >= 0, "Budget must be 0 or more"),
  formCurrency:      z.string(),
  formExpectedClose: z.string(),
  formNotes:         z.string(),
  formMetaIndustry:  z.string(),
  formMetaPriority:  z.string(),
  formFirstName:     z.string().trim().min(1, "First name is required"),
  formLastName:      z.string().trim().min(1, "Last name is required"),
  formEmail:         z.string().trim().refine(
    (value) => value === "" || z.string().email().safeParse(value).success,
    "Enter a valid email address"
  ),
  formPhone:         z.string(),
  formMobile:        z.string(),
  formCompany:       z.string(),
  formJobTitle:      z.string(),
  formContactSource: z.string(),
  formProducts:      z.array(leadCreateFormProductSchema),
});

export type LeadCreateFormValues = z.infer<typeof leadCreateFormSchema>;

export const updateLeadPayloadSchema = z.object({
  title:          z.string().optional(),
  assigned_to:    z.string().nullable().optional(),
  status:         leadStatusSchema.optional(),
  priority:       z.string().optional(),
  score:          z.number().optional(),
  source:         z.string().optional(),
  budget:         z.number().optional(),
  currency:       z.string().optional(),
  expected_close: z.string().optional(),
  notes:           z.string().optional(),
  meta:            z.record(z.unknown()).optional(),
  transfer_reason: z.string().optional(),
  transfer_note:   z.string().optional(),
});

export const changeLeadStatusPayloadSchema = z.object({
  status: leadStatusSchema,
});

export const voidLeadPayloadSchema = z.object({
  reason: z.string().optional(),
});

export const transferLeadPayloadSchema = z.object({
  assigned_to:      z.string().min(1),
  transfer_reason: z.string().optional(),
  transfer_note:   z.string().optional(),
});

export const bulkTransferLeadPayloadSchema = z.object({
  lead_ids:        z.array(z.string().min(1)).min(1),
  assigned_to:      z.string().min(1),
  transfer_reason: z.string().optional(),
  transfer_note:   z.string().optional(),
});

export const createLeadNotePayloadSchema = z.object({
  content: z.string().min(1),
});

export const createLeadReminderPayloadSchema = z.object({
  title:       z.string().min(1),
  description: z.string().optional(),
  remind_at:   z.string().min(1),
  assigned_to: z.string().optional(),
});

export const createLeadTaskPayloadSchema = z.object({
  title:       z.string().min(1),
  description: z.string().optional(),
  due_at:      z.string().optional(),
  priority:    z.string().optional(),
  assigned_to: z.string().optional(),
});

export const attachLeadProductPayloadSchema = z.object({
  product_id: z.string().min(1),
  quantity:   z.number().optional(),
  unit_price: z.number().optional(),
  discount:   z.number().optional(),
  note:       z.string().optional(),
});

export const attachLeadTagPayloadSchema = z.object({
  tag_id: z.string().min(1),
});

const bulkLeadIdsSchema = z.object({
  lead_ids: z.array(z.string().min(1)).min(1),
});

export const bulkLeadAssignPayloadSchema = bulkLeadIdsSchema.extend({
  action:          z.literal("assign"),
  assigned_to:     z.string().nullable(),
  transfer_reason: z.string().optional(),
  transfer_note:   z.string().optional(),
});

export const bulkLeadAddTagPayloadSchema = bulkLeadIdsSchema.extend({
  action: z.literal("add_tag"),
  tag_id: z.string().min(1),
});

export const bulkLeadChangeStagePayloadSchema = bulkLeadIdsSchema.extend({
  action: z.literal("change_stage"),
  stage:  leadStatusSchema,
});

export const bulkLeadSetReminderPayloadSchema = bulkLeadIdsSchema.extend({
  action: z.literal("set_reminder"),
  reminder: createLeadReminderPayloadSchema,
});

export const bulkLeadVoidPayloadSchema = bulkLeadIdsSchema.extend({
  action: z.literal("void"),
  reason: z.string().optional(),
});

export const bulkLeadPayloadSchema = z.discriminatedUnion("action", [
  bulkLeadAssignPayloadSchema,
  bulkLeadAddTagPayloadSchema,
  bulkLeadChangeStagePayloadSchema,
  bulkLeadSetReminderPayloadSchema,
  bulkLeadVoidPayloadSchema,
]);
