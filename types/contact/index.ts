export interface Contact {
  id: string;
  name: string;
  countryCode: string;
  phone: string;
  email: string;
  stage: "Lead" | "Customer" | "Prospect" | "Deal";
  leads: number;
  deals: number;
  active: boolean;
  createdAt: string;
}
