import { isAxiosError } from "axios";

/**
 * Get user-friendly error message
 */
export function getUserFriendlyError(error: unknown, context?: string): string {
  if (isAxiosError(error) && error.response?.data?.message) {
    return error.response.data.message;
  }

  if (error instanceof Error) {
    return error.message;
  }
  
  if (typeof error === "string") {
    return error;
  }
  
  return `An error occurred${context ? ` during ${context}` : ""}. Please try again.`;
}
