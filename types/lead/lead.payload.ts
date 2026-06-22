import type { z } from "zod";
import type {
  attachLeadProductPayloadSchema,
  attachLeadTagPayloadSchema,
  bulkLeadAddTagPayloadSchema,
  bulkLeadAssignPayloadSchema,
  bulkLeadChangeStagePayloadSchema,
  bulkLeadPayloadSchema,
  bulkLeadSetReminderPayloadSchema,
  bulkLeadVoidPayloadSchema,
  bulkTransferLeadPayloadSchema,
  changeLeadStatusPayloadSchema,
  createLeadNotePayloadSchema,
  createLeadPayloadSchema,
  createLeadReminderPayloadSchema,
  createLeadTaskPayloadSchema,
  leadContactPayloadSchema,
  leadProductPayloadSchema,
  listLeadsParamsSchema,
  transferLeadPayloadSchema,
  updateLeadPayloadSchema,
  voidLeadPayloadSchema,
} from "./lead.schema";

export type ListLeadsParams = z.infer<typeof listLeadsParamsSchema>;

export type LeadContactPayload = z.infer<typeof leadContactPayloadSchema>;

export type LeadProductPayload = z.infer<typeof leadProductPayloadSchema>;

export type CreateLeadPayload = z.infer<typeof createLeadPayloadSchema>;

export type UpdateLeadPayload = z.infer<typeof updateLeadPayloadSchema>;

export type ChangeLeadStatusPayload = z.infer<typeof changeLeadStatusPayloadSchema>;

export type VoidLeadPayload = z.infer<typeof voidLeadPayloadSchema>;

export type TransferLeadPayload = z.infer<typeof transferLeadPayloadSchema>;

export type BulkTransferLeadPayload = z.infer<typeof bulkTransferLeadPayloadSchema>;

export type CreateLeadNotePayload = z.infer<typeof createLeadNotePayloadSchema>;

export type CreateLeadReminderPayload = z.infer<typeof createLeadReminderPayloadSchema>;

export type CreateLeadTaskPayload = z.infer<typeof createLeadTaskPayloadSchema>;

export type AttachLeadProductPayload = z.infer<typeof attachLeadProductPayloadSchema>;

export type AttachLeadTagPayload = z.infer<typeof attachLeadTagPayloadSchema>;

export type BulkLeadAssignPayload = z.infer<typeof bulkLeadAssignPayloadSchema>;

export type BulkLeadAddTagPayload = z.infer<typeof bulkLeadAddTagPayloadSchema>;

export type BulkLeadChangeStagePayload = z.infer<typeof bulkLeadChangeStagePayloadSchema>;

export type BulkLeadSetReminderPayload = z.infer<typeof bulkLeadSetReminderPayloadSchema>;

export type BulkLeadVoidPayload = z.infer<typeof bulkLeadVoidPayloadSchema>;

export type BulkLeadPayload = z.infer<typeof bulkLeadPayloadSchema>;
