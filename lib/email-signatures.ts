export type SignaturePlan = "free" | "premium";
export type TenantType = "restaurant" | "partner" | "internal";

export type SignatureToken =
  | "{EmployeeName}"
  | "{JobTitle}"
  | "{Phone}"
  | "{Email}"
  | "{RestaurantName}"
  | "{Logo}"
  | "{OrderOnlineURL}"
  | "{ReservationURL}"
  | "{WebsiteURL}"
  | "{FacebookURL}"
  | "{InstagramURL}"
  | "{LinkedInURL}";

export type SignatureFormValues = {
  tenantType: TenantType;
  plan: SignaturePlan;
  employeeName: string;
  jobTitle: string;
  phone: string;
  email: string;
  restaurantName: string;
  logoUrl: string;
  primaryColor: string;
  secondaryColor: string;
  orderOnlineUrl: string;
  reservationUrl: string;
  websiteUrl: string;
  facebookUrl: string;
  instagramUrl: string;
  linkedinUrl: string;
  showFacebook: boolean;
  showInstagram: boolean;
  showLinkedIn: boolean;
};

export type SignatureTemplate = {
  id: string;
  name: string;
  tenantTypes: TenantType[];
  premiumOnly?: boolean;
  description: string;
  ctaMode: "order" | "reservation" | "both" | "website" | "support";
  accent: "left" | "top" | "button" | "minimal";
};

export const SIGNATURE_TEMPLATES: SignatureTemplate[] = [
  {
    id: "restaurant-classic",
    name: "Restaurant Classic",
    tenantTypes: ["restaurant", "internal"],
    description: "Logo, profile details, and order CTA.",
    ctaMode: "order",
    accent: "left",
  },
  {
    id: "restaurant-owner",
    name: "Owner / Founder",
    tenantTypes: ["restaurant"],
    description: "Executive style with reservation and order links.",
    ctaMode: "both",
    accent: "top",
  },
  {
    id: "manager-profile",
    name: "Manager Profile",
    tenantTypes: ["restaurant", "internal"],
    description: "Operational contact layout for managers.",
    ctaMode: "reservation",
    accent: "minimal",
  },
  {
    id: "sales-marketing",
    name: "Sales & Marketing",
    tenantTypes: ["restaurant", "partner", "internal"],
    premiumOnly: true,
    description: "Stronger CTA treatment for sales outreach.",
    ctaMode: "both",
    accent: "button",
  },
  {
    id: "support-service",
    name: "Support Team",
    tenantTypes: ["restaurant", "internal"],
    description: "Support-first layout with clean contact hierarchy.",
    ctaMode: "support",
    accent: "minimal",
  },
  {
    id: "partner-corporate",
    name: "Partner Corporate",
    tenantTypes: ["partner"],
    description: "Partner/reseller branding with website CTA.",
    ctaMode: "website",
    accent: "left",
  },
];

export const TOKEN_LABELS: Record<SignatureToken, string> = {
  "{EmployeeName}": "Employee name",
  "{JobTitle}": "Job title",
  "{Phone}": "Phone",
  "{Email}": "Email",
  "{RestaurantName}": "Restaurant/company name",
  "{Logo}": "Logo URL",
  "{OrderOnlineURL}": "Order online URL",
  "{ReservationURL}": "Reservation URL",
  "{WebsiteURL}": "Website URL",
  "{FacebookURL}": "Facebook URL",
  "{InstagramURL}": "Instagram URL",
  "{LinkedInURL}": "LinkedIn URL",
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function escapeAttr(value: string): string {
  return escapeHtml(value.trim());
}

function safeUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return escapeAttr(trimmed);
  return escapeAttr(`https://${trimmed}`);
}

export function normalizePlan(plan?: string | null): SignaturePlan {
  return plan?.toLowerCase().includes("premium") ? "premium" : "free";
}

export function buildTokenMap(values: SignatureFormValues): Record<SignatureToken, string> {
  return {
    "{EmployeeName}": escapeHtml(values.employeeName),
    "{JobTitle}": escapeHtml(values.jobTitle),
    "{Phone}": escapeHtml(values.phone),
    "{Email}": escapeHtml(values.email),
    "{RestaurantName}": escapeHtml(values.restaurantName),
    "{Logo}": safeUrl(values.logoUrl),
    "{OrderOnlineURL}": safeUrl(values.orderOnlineUrl),
    "{ReservationURL}": safeUrl(values.reservationUrl),
    "{WebsiteURL}": safeUrl(values.websiteUrl),
    "{FacebookURL}": safeUrl(values.facebookUrl),
    "{InstagramURL}": safeUrl(values.instagramUrl),
    "{LinkedInURL}": safeUrl(values.linkedinUrl),
  };
}

export function isTemplateAllowed(template: SignatureTemplate, values: SignatureFormValues): boolean {
  if (!template.tenantTypes.includes(values.tenantType)) return false;
  if (values.plan === "free" && template.premiumOnly) return false;
  return true;
}

function renderLogo(values: SignatureFormValues): string {
  const tokenMap = buildTokenMap(values);
  const logo = tokenMap["{Logo}"];
  if (!logo) {
    return `<div style="width:112px;height:64px;background:#f2f4f7;color:#667085;font-family:Arial,sans-serif;font-size:12px;text-align:center;line-height:64px;">Logo</div>`;
  }

  return `<img src="${logo}" width="112" alt="${tokenMap["{RestaurantName}"]}" style="display:block;width:112px;max-width:112px;height:auto;border:0;outline:none;text-decoration:none;">`;
}

function renderSocialLinks(values: SignatureFormValues): string {
  const tokenMap = buildTokenMap(values);
  const links = [
    values.showFacebook && tokenMap["{FacebookURL}"] ? { label: "Facebook", url: tokenMap["{FacebookURL}"], text: "f" } : null,
    values.showInstagram && tokenMap["{InstagramURL}"] ? { label: "Instagram", url: tokenMap["{InstagramURL}"], text: "ig" } : null,
    values.showLinkedIn && tokenMap["{LinkedInURL}"] ? { label: "LinkedIn", url: tokenMap["{LinkedInURL}"], text: "in" } : null,
  ].filter(Boolean) as Array<{ label: string; url: string; text: string }>;

  if (links.length === 0) return "";

  return `<tr><td style="padding-top:8px;">
    <table cellpadding="0" cellspacing="0" border="0" role="presentation"><tr>
      ${links
        .map(
          (link) =>
            `<td style="padding-right:6px;"><a href="${link.url}" aria-label="${link.label}" style="display:inline-block;width:22px;height:22px;border-radius:11px;background:${escapeAttr(values.secondaryColor)};color:#ffffff;font-family:Arial,sans-serif;font-size:10px;font-weight:bold;line-height:22px;text-align:center;text-decoration:none;">${link.text}</a></td>`
        )
        .join("")}
    </tr></table>
  </td></tr>`;
}

function renderCtas(template: SignatureTemplate, values: SignatureFormValues): string {
  const tokenMap = buildTokenMap(values);
  const buttonStyle = `display:inline-block;background:${escapeAttr(values.primaryColor)};color:#ffffff;font-family:Arial,sans-serif;font-size:12px;font-weight:bold;line-height:16px;text-decoration:none;padding:7px 11px;border-radius:4px;`;
  const textLinkStyle = `color:${escapeAttr(values.primaryColor)};font-family:Arial,sans-serif;font-size:12px;font-weight:bold;text-decoration:none;`;
  const links: Array<{ label: string; url: string; button?: boolean }> = [];

  if ((template.ctaMode === "order" || template.ctaMode === "both") && tokenMap["{OrderOnlineURL}"]) {
    links.push({ label: "Order Online", url: tokenMap["{OrderOnlineURL}"], button: template.accent === "button" });
  }
  if ((template.ctaMode === "reservation" || template.ctaMode === "both") && tokenMap["{ReservationURL}"]) {
    links.push({ label: "Book a Table", url: tokenMap["{ReservationURL}"], button: template.accent === "button" });
  }
  if ((template.ctaMode === "website" || template.ctaMode === "support") && tokenMap["{WebsiteURL}"]) {
    links.push({ label: template.ctaMode === "support" ? "Support Portal" : "Visit Website", url: tokenMap["{WebsiteURL}"] });
  }

  if (links.length === 0) return "";

  return `<tr><td style="padding-top:10px;">
    ${links
      .map((link) => `<a href="${link.url}" style="${link.button ? buttonStyle : textLinkStyle}">${link.label}</a>`)
      .join(`<span style="font-family:Arial,sans-serif;font-size:12px;color:#98a2b3;">&nbsp;|&nbsp;</span>`)}
  </td></tr>`;
}

export function generateSignatureHtml(template: SignatureTemplate, values: SignatureFormValues): string {
  const tokenMap = buildTokenMap(values);
  const primary = escapeAttr(values.primaryColor);
  const secondary = escapeAttr(values.secondaryColor);
  const emailHref = tokenMap["{Email}"] ? `mailto:${tokenMap["{Email}"]}` : "";
  const phoneHref = tokenMap["{Phone}"] ? `tel:${tokenMap["{Phone}"].replace(/\s+/g, "")}` : "";
  const topBorder = template.accent === "top" ? `<tr><td colspan="2" style="height:4px;background:${primary};font-size:0;line-height:0;">&nbsp;</td></tr>` : "";
  const dividerColor = template.accent === "left" ? primary : "#e4e7ec";
  const watermark =
    values.plan === "free"
      ? `<tr><td colspan="2" style="padding-top:8px;font-family:Arial,sans-serif;font-size:11px;color:#888888;">Powered by <a href="https://www.foodchow.com" style="color:#ff6b00;font-weight:bold;text-decoration:none;">FoodChow</a></td></tr>`
      : "";

  return `<table cellpadding="0" cellspacing="0" border="0" role="presentation" style="border-collapse:collapse;mso-table-lspace:0pt;mso-table-rspace:0pt;">
  ${topBorder}
  <tr>
    <td valign="top" style="padding:12px 14px 12px 0;border-right:3px solid ${dividerColor};">${renderLogo(values)}</td>
    <td valign="top" style="padding:10px 0 10px 14px;">
      <table cellpadding="0" cellspacing="0" border="0" role="presentation" style="border-collapse:collapse;">
        <tr><td style="font-family:Arial,Calibri,sans-serif;font-size:16px;line-height:20px;font-weight:bold;color:#1f2937;">${tokenMap["{EmployeeName}"]}</td></tr>
        <tr><td style="padding-top:2px;font-family:Arial,Calibri,sans-serif;font-size:13px;line-height:18px;color:${secondary};">${tokenMap["{JobTitle}"]} | ${tokenMap["{RestaurantName}"]}</td></tr>
        <tr><td style="padding-top:8px;font-family:Arial,Calibri,sans-serif;font-size:12px;line-height:18px;color:#475467;">
          ${phoneHref ? `<a href="${phoneHref}" style="color:#475467;text-decoration:none;">${tokenMap["{Phone}"]}</a>` : tokenMap["{Phone}"]}
          <span style="color:#98a2b3;">&nbsp;|&nbsp;</span>
          ${emailHref ? `<a href="${emailHref}" style="color:#475467;text-decoration:none;">${tokenMap["{Email}"]}</a>` : tokenMap["{Email}"]}
        </td></tr>
        ${renderCtas(template, values)}
        ${renderSocialLinks(values)}
      </table>
    </td>
  </tr>
  ${watermark}
</table>`;
}
