import api from "@/lib/core/api";
import { API_ENDPOINTS } from "@/lib/core/endpoints";
import type { ApiResponse } from "@/types/api";
import type { ListEmailsData, ListEmailsParams, SendEmailData, SendEmailPayload } from "@/types";

export type ListEmailsResponse = ApiResponse<ListEmailsData>;
export type SendEmailResponse = ApiResponse<SendEmailData>;

type SendMailRequest = Omit<SendEmailPayload, "body" | "html"> & {
  text: string;
  html?: string;
};

function toSendMailRequest(payload: SendEmailPayload): SendMailRequest {
  const { body, html, ...rest } = payload;
  return {
    ...rest,
    text: body,
    ...(html ? { html } : {}),
  };
}

export const emailService = {
  list: (orgId: string, params?: ListEmailsParams) =>
    api.get<ListEmailsResponse>(API_ENDPOINTS.EMAILS.LIST(orgId), { params }),

  send: (orgId: string, payload: SendEmailPayload) =>
    api.post<SendEmailResponse>(API_ENDPOINTS.EMAILS.SEND(orgId), toSendMailRequest(payload)),
};
