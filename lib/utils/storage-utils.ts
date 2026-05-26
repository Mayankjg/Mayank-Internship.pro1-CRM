/**
 * Utility functions for managing localStorage and sessionStorage
 */

export const STORAGE_KEYS = {
  AUTH: "auth-storage",
  SETTINGS_TAB: "settings-active-tab",
} as const;

export const SESSION_KEYS = {
  // Add session keys as needed
} as const;

/**
 * Clear all authentication-related data from localStorage
 */
export function clearAuthStorage(): void {
  if (typeof window === "undefined") return;
  
  localStorage.removeItem(STORAGE_KEYS.AUTH);
}

/**
 * Clear everything on logout
 */
export function clearStorageOnLogout(): void {
  if (typeof window === "undefined") return;
  
  // Save theme before clearing
  const savedTheme = localStorage.getItem("theme");
  
  // Clear everything
  localStorage.clear();
  sessionStorage.clear();
  
  // Restore theme
  if (savedTheme) {
    localStorage.setItem("theme", savedTheme);
  }
}
