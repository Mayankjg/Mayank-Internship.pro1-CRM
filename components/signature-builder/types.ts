export type BlockType = 
  | "text" | "image" | "social" | "divider" | "row" | "column" | "group"
  | "table" | "table_row" | "table_cell"   // Dedicated table types (visually distinct from layout rows)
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
  textAlign?: "left" | "center" | "right" | "justify" | "";
  horizontalAlign?: "left" | "center" | "right" | "stretch";
  verticalAlign?: "top" | "center" | "bottom";
  fontWeight?: "normal" | "bold";
  width?: string | number; // percentage or px
  height?: string | number; // auto or px
  layout?: "50-50" | "30-70" | "70-30" | "100" | "40-60"; // For rows
  borderRight?: string;
  border?: string;
  borderRadius?: number;
  hideIfEmpty?: string; // e.g., "{MobilePhone}"
  
  // Image Specific / Advanced Settings
  linkUrl?: string;
  linkAltText?: string;
  
  visibilityMode?: "always" | "auto_hiding" | "conditional";
  visibilityConditionField?: string;
  visibilityConditionOperator?: string;
  visibilityConditionValue?: string;
  
  paddingAllSame?: boolean;
  paddingAll?: number;
  
  borderAllSame?: boolean;
  borderStyle?: string;
  borderWidth?: number;
  borderColor?: string;
  
  borderLeftStyle?: string;
  borderLeftWidth?: number;
  borderLeftColor?: string;
  
  borderRightStyle?: string;
  borderRightWidth?: number;
  borderRightColor?: string;
  
  borderTopStyle?: string;
  borderTopWidth?: number;
  borderTopColor?: string;
  
  borderBottomStyle?: string;
  borderBottomWidth?: number;
  borderBottomColor?: string;
}

export interface GlobalSignatureStyle {
  fontFamily: string;
  fontSize: number;
  color: string;
  lineHeight: string;
  
  rtl: boolean;
  
  backgroundColor: string;
  backgroundImageUrl: string;
  
  horizontalAlign: "Left" | "Center" | "Right" | "Stretch";
  textAlign: "Left" | "Center" | "Right" | "Justify" | "Inherit";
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
