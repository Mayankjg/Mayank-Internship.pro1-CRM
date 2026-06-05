import { isAxiosError } from "axios";

/**
 * Get user-friendly error message
 */
export function getUserFriendlyError(error: unknown, context?: string): string {
  if (isAxiosError(error) && error.response?.data) {
    const data = error.response.data;
    
    // Handle validation errors with errors array
    if (data.errors && Array.isArray(data.errors) && data.errors.length > 0) {
      // Return the first validation error message
      return data.errors[0].message || data.message || "Validation error occurred";
    }
    
    // Handle simple message response
    if (data.message) {
      return data.message;
    }
  }

  if (error instanceof Error) {
    return error.message;
  }
  
  if (typeof error === "string") {
    return error;
  }
  
  return `An error occurred${context ? ` during ${context}` : ""}. Please try again.`;
}
