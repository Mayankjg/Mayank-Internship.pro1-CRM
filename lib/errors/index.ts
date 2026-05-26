/**
 * Get user-friendly error message
 */
export function getUserFriendlyError(error: unknown, context?: string): string {
  if (error instanceof Error) {
    return error.message;
  }
  
  if (typeof error === "string") {
    return error;
  }
  
  return `An error occurred${context ? ` during ${context}` : ""}. Please try again.`;
}
