export const ROLE_TYPE = {
  CUSTOM: "custom",
  SYSTEM: "system",
} as const;

export type RoleType = (typeof ROLE_TYPE)[keyof typeof ROLE_TYPE];

export const ROLE_TYPE_LABELS: Record<RoleType, string> = {
  [ROLE_TYPE.CUSTOM]: "Custom",
  [ROLE_TYPE.SYSTEM]: "System",
};

export const SYSTEM_ROLE_KEYS = {
  ADMIN: "admin",
  MANAGER: "manager",
  SALES: "sales",
} as const;

export type SystemRoleKey = (typeof SYSTEM_ROLE_KEYS)[keyof typeof SYSTEM_ROLE_KEYS];

export const SYSTEM_ROLE_LABELS: Record<SystemRoleKey, string> = {
  [SYSTEM_ROLE_KEYS.ADMIN]: "Admin",
  [SYSTEM_ROLE_KEYS.MANAGER]: "Manager",
  [SYSTEM_ROLE_KEYS.SALES]: "Sales",
};

export const ROLE_TYPE_OPTIONS = Object.values(ROLE_TYPE).map((type) => ({
  value: type,
  label: ROLE_TYPE_LABELS[type],
}));
