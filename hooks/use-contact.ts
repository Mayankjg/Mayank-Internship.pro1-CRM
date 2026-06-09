import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  contactService,
  type CreateContactPayload,
  type UpdateContactPayload,
} from "@/services/contact-service";
import type { ListContactsParams } from "@/types";
import { toUIContact } from "@/types";
import { getUserFriendlyError } from "@/lib/errors";

export { type ListContactsParams, type CreateContactPayload, type UpdateContactPayload };

/* =========================
   Query Keys
========================= */

export const contactKeys = {
  all:    (orgId: string) => ["contacts", orgId] as const,
  lists:  (orgId: string) => ["contacts", orgId, "list"] as const,
  detail: (orgId: string, id: string) => ["contacts", orgId, id] as const,
};

/* =========================
   Shared error helper
========================= */

function toApiError(message: string | undefined, fallback: string): Error {
  const error = new Error(message ?? fallback) as Error & {
    response: { status: number; data: { success: false; message: string } };
  };
  error.response = {
    status: 400,
    data: { success: false, message: message ?? fallback },
  };
  return error;
}

/* =========================
   useContacts
   GET /v1/organizations/:orgId/contacts
========================= */

export function useContacts(orgId: string, params?: ListContactsParams) {
  return useQuery({
    queryKey:        [...contactKeys.lists(orgId), params] as const,
    queryFn:         () => contactService.list(orgId, params).then((res) => res.data),
    enabled:         !!orgId,
    placeholderData: keepPreviousData,  // prevents flash on filter/search change
    staleTime:       30 * 1000,
    select:          (response) => {
      if (!response.success || !response.data?.contacts) {
        return { contacts: [], pagination: null };
      }
      return {
        contacts:   response.data.contacts.map(toUIContact),
        pagination: response.data.pagination,
      };
    },
  });
}

/* =========================
   useContact
   GET /v1/organizations/:orgId/contacts/:id
========================= */

export function useContact(orgId: string, id: string) {
  return useQuery({
    queryKey: contactKeys.detail(orgId, id),
    queryFn:  () => contactService.getById(orgId, id).then((res) => res.data),
    enabled:  !!orgId && !!id,
    select:   (response) => {
      if (!response.success || !response.data?.contact) return null;
      return toUIContact(response.data.contact);
    },
  });
}

/* =========================
   useCreateContact
   POST /v1/organizations/:orgId/contacts
========================= */

export function useCreateContact(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: CreateContactPayload) => {
      const res = await contactService.create(orgId, payload);
      if (!res.data.success) throw toApiError(res.data.message, "Failed to create contact");
      return res.data;
    },

    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: contactKeys.lists(orgId) });
      toast.success(response.message ?? "Contact created successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "createContact"));
    },
  });

  return { ...mutation, isCreating: mutation.isPending };
}

/* =========================
   useUpdateContact
   PATCH /v1/organizations/:orgId/contacts/:id
   id passed at hook level — use when editing a specific known contact.
========================= */

export function useUpdateContact(orgId: string, id: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: UpdateContactPayload) => {
      const res = await contactService.update(orgId, id, payload);
      if (!res.data.success) throw toApiError(res.data.message, "Failed to update contact");
      return res.data;
    },

    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: contactKeys.lists(orgId) });
      queryClient.invalidateQueries({ queryKey: contactKeys.detail(orgId, id) });
      toast.success(response.message ?? "Contact updated successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "updateContact"));
    },
  });

  return { ...mutation, isUpdating: mutation.isPending };
}

/* =========================
   useDeleteContact
   DELETE /v1/organizations/:orgId/contacts/:id
========================= */

export function useDeleteContact(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await contactService.delete(orgId, id);
      if (!res.data.success) throw toApiError(res.data.message, "Failed to delete contact");
      return { ...res.data, _deletedId: id };
    },

    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: contactKeys.all(orgId) });
      toast.success(response.message ?? "Contact deleted successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "deleteContact"));
    },
  });

  return { ...mutation, isDeleting: mutation.isPending };
}