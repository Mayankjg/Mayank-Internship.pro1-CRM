import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type { EmailAttachmentPayload, GetEmailData, ListEmailsData, ListEmailsParams, SendEmailData, SendEmailPayload } from "@/types";

export type ListEmailsResponse = ApiResponse<ListEmailsData>;
export type SendEmailResponse = ApiResponse<SendEmailData>;
export type GetEmailResponse = ApiResponse<GetEmailData>;

type SendMailRequest = Omit<SendEmailPayload, "body" | "html" | "attachments"> & {
  text: string;
  html?: string;
  attachments?: EmailAttachmentPayload[];
};

function fileToBase64Attachment(file: File): Promise<EmailAttachmentPayload> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Failed to read attachment."));
        return;
      }

      const [, content = reader.result] = reader.result.split(",");
      resolve({
        filename: file.name,
        content_type: file.type || "application/octet-stream",
        content,
      });
    };
    reader.onerror = () => reject(reader.error ?? new Error("Failed to read attachment."));
    reader.readAsDataURL(file);
  });
}

async function toSendMailRequest(payload: SendEmailPayload): Promise<SendMailRequest> {
  const { body, html, attachments, ...rest } = payload;
  const encodedAttachments = attachments?.length
    ? await Promise.all(attachments.map(fileToBase64Attachment))
    : undefined;

  return {
    ...rest,
    text: body,
    ...(html ? { html } : {}),
    ...(encodedAttachments?.length ? { attachments: encodedAttachments } : {}),
  };
}

export const emailService = {
  list: (orgId: string, params?: ListEmailsParams) =>
    api.get<ListEmailsResponse>(API_ENDPOINTS.EMAILS.LIST(orgId), { params }),

  getById: (orgId: string, emailId: string) =>
    api.get<GetEmailResponse>(API_ENDPOINTS.EMAILS.BY_ID(orgId, emailId)),

  delete: (orgId: string, emailId: string) =>
    api.delete<ApiResponse<null>>(API_ENDPOINTS.EMAILS.BY_ID(orgId, emailId)),

  send: async (orgId: string, payload: SendEmailPayload) => {
    const request = await toSendMailRequest(payload);
    return api.post<SendEmailResponse>(API_ENDPOINTS.EMAILS.SEND(orgId), request);
  },
};
