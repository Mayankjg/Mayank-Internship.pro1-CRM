import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  contactService,
  type CreateContactPayload,
} from "@/services/contact-service";
import { toUIContact } from "@/types";
import { getUserFriendlyError } from "@/lib/errors";

export { type CreateContactPayload };

/* =========================
   Query Keys
========================= */

export const contactKeys = {
  all:    (orgId: string) => ["contacts", orgId] as const,
  lists:  (orgId: string) => ["contacts", orgId, "list"] as const,
  detail: (orgId: string, id: string) => ["contacts", orgId, id] as const,
};

/* =========================
   useContacts
   GET /v1/organizations/:orgId/contacts
========================= */

export function useContacts(orgId: string) {
  return useQuery({
    queryKey: contactKeys.lists(orgId),
    queryFn:  () => contactService.list(orgId).then((res) => res.data),
    enabled:  !!orgId,
    select:   (response) => {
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
    // res.data → ApiResponse<CreateContactData>
    // = { success, message, data: { contact } }
    mutationFn: async (payload: CreateContactPayload) => {
      const res = await contactService.create(orgId, payload);

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to create contact"
        );
        error.response = {
          status: 400,
          data: { success: false, message: res.data.message },
        };
        throw error;
      }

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

  return {
    ...mutation,
    isCreating: mutation.isPending,
  };
}

/* =========================
   useUpdateContact
   PUT /v1/organizations/:orgId/contacts/:id
========================= */

export function useUpdateContact(orgId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: CreateContactPayload }) => {
      const res = await contactService.update(orgId, id, payload);

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to update contact"
        );
        error.response = {
          status: 400,
          data: { success: false, message: res.data.message },
        };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: contactKeys.lists(orgId) });
      toast.success(response.message ?? "Contact updated successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "updateContact"));
    },
  });

  return {
    ...mutation,
    isUpdating: mutation.isPending,
  };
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

      if (!res.data.success) {
        const error: any = new Error(
          res.data.message ?? "Failed to delete contact"
        );
        error.response = {
          status: 400,
          data: { success: false, message: res.data.message },
        };
        throw error;
      }

      return res.data;
    },

    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: contactKeys.lists(orgId) });
      toast.success(response.message ?? "Contact deleted successfully.");
    },

    onError: (error) => {
      toast.error(getUserFriendlyError(error, "deleteContact"));
    },
  });

  return {
    ...mutation,
    isDeleting: mutation.isPending,
  };
}
