// ─── API response types ───────────────────────────────────────────────────────

export type {
  ContactData,
  ListContactsData,
  GetContactData,
  CreateContactData,
  UpdateContactData,
  DeleteContactData,
} from "./contact.api";

// ─── Request payload types ────────────────────────────────────────────────────

export type {
  ListContactsParams,
  CreateContactPayload,
  UpdateContactPayload,
} from "./contact.payload";

// ─── UI types ─────────────────────────────────────────────────────────────────

export type { UIContact } from "./contact.ui";
export { toUIContact } from "./contact.ui";