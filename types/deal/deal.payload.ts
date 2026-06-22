import type { z } from "zod";
import type {
  attachDealTagPayloadSchema,
  changeDealStagePayloadSchema,
  createDealNotePayloadSchema,
  createDealPayloadSchema,
  createDealProductPayloadSchema,
  createDealReminderPayloadSchema,
  createDealTaskPayloadSchema,
  dealProductPayloadSchema,
  listDealsParamsSchema,
  updateDealPayloadSchema,
} from "./deal.schema";

export type ListDealsParams = z.infer<typeof listDealsParamsSchema>;

export type DealProductPayload = z.infer<typeof dealProductPayloadSchema>;

export type CreateDealPayload = z.infer<typeof createDealPayloadSchema>;

export type UpdateDealPayload = z.infer<typeof updateDealPayloadSchema>;

export type ChangeDealStagePayload = z.infer<typeof changeDealStagePayloadSchema>;

export type CreateDealTaskPayload = z.infer<typeof createDealTaskPayloadSchema>;

export type CreateDealReminderPayload = z.infer<typeof createDealReminderPayloadSchema>;

export type CreateDealNotePayload = z.infer<typeof createDealNotePayloadSchema>;

export type AttachDealTagPayload = z.infer<typeof attachDealTagPayloadSchema>;

export type CreateDealProductPayload = z.infer<typeof createDealProductPayloadSchema>;
