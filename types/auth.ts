export type AuthStatus = "unauthenticated" | "authenticated";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  organizationName: string;
  phone?: string;
  phoneCountryCode?: string;
}

export interface LoginData {
  accessToken: string;
  customer_id: string;
  email: string;
  name: string;
  role?: "agent" | "admin" | "manager" | "owner";
  type?: "subuser" | "customer";
}
