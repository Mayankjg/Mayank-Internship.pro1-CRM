export type BlockType = 
  | "text" | "image" | "social" | "divider" | "row" | "column" | "group"
  | "address_fields" | "personal_fields" | "contact_fields" | "all_fields"
  | "banner" | "user_photo" | "rotating_banner" | "disclaimer"
  | "glyph_telephone" | "glyph_fax" | "glyph_mobile" | "glyph_envelope"
  | "glyph_envelope_outline" | "glyph_globe" | "glyph_at" | "glyph_cloud"
  | "glyph_home" | "glyph_mapmarker" | "glyph_user" | "glyph_users"
  | "spacer";

export type SocialNetwork = "facebook" | "twitter" | "linkedin" | "instagram";

export interface SocialLink {
  network: SocialNetwork;
  url: string;
  enabled: boolean;
}

export interface BlockStyle {
  fontFamily?: string;
  fontSize?: number;
  color?: string;
  lineHeight?: number;
  paddingTop?: number;
  paddingBottom?: number;
  paddingLeft?: number;
  paddingRight?: number;
  backgroundColor?: string;
  textAlign?: "left" | "center" | "right";
  fontWeight?: "normal" | "bold";
  width?: string | number; // percentage or px
  layout?: "50-50" | "30-70" | "70-30" | "100" | "40-60"; // For rows
  borderRight?: string;
  border?: string;
  borderRadius?: number;
  hideIfEmpty?: string; // e.g., "{MobilePhone}"
}

export interface SignatureBlock {
  id: string;
  type: BlockType | "social";
  content?: string;
  style: BlockStyle;
  children: SignatureBlock[];
  socialLinks?: SocialLink[];
}

// Available tokens for dynamic data
export const SIGNATURE_TOKENS = [
  "{EmployeeName}",
  "{JobTitle}",
  "{Phone}",
  "{Email}",
  "{RestaurantName}",
  "{Logo}",
  "{OrderOnlineURL}",
  "{ReservationURL}",
  "{WebsiteURL}",
  "{FacebookURL}",
  "{InstagramURL}",
  "{LinkedInURL}",
];
