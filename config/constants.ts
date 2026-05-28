import countries from "world-countries";
import * as ct from "countries-and-timezones";
import type { Timezone } from "countries-and-timezones";


const getFlagEmoji = (countryCode: string) => {
  const codePoints = countryCode
    .toUpperCase()
    .split("")
    .map((char) => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
};

const getDialCode = (country: typeof countries[0]) => {
  const root = country.idd.root || "";
  const suffix = country.idd.suffixes?.[0] || "";
  
  if (root === "+1" && suffix.length >= 3) {
    return "+1";
  }
  
  return root + suffix;
};

// Build both COUNTRIES and COUNTRY_CODES in a single pass for better performance
const { COUNTRIES: countriesTemp, COUNTRY_CODES: countryCodesTemp } = countries.reduce(
  (acc, country) => {
    const dialCode = getDialCode(country);
    const flag = getFlagEmoji(country.cca2);
    
    // Add to COUNTRIES array
    acc.COUNTRIES.push({
      value: country.cca2,
      label: country.name.common,
      phone: dialCode,
      flag,
    });
    
    // Add to COUNTRY_CODES array only if has dial code
    if (country.idd.root) {
      acc.COUNTRY_CODES.push({
        id: country.cca2,
        code: dialCode,
        country: country.cca3,
        name: country.name.common,
        flag,
      });
    }
    
    return acc;
  },
  {
    COUNTRIES: [] as Array<{
      value: string;
      label: string;
      phone: string;
      flag: string;
    }>,
    COUNTRY_CODES: [] as Array<{
      id: string;
      code: string;
      country: string;
      name: string;
      flag: string;
    }>,
  }
);

// Sort after building
export const COUNTRIES = countriesTemp.sort((a, b) => a.label.localeCompare(b.label));
export const COUNTRY_CODES = countryCodesTemp.sort((a, b) => a.name.localeCompare(b.name));


const allTimezones = ct.getAllTimezones();
export const TIMEZONES = Object.values(allTimezones)
  .map((tz: Timezone) => ({
    value: tz.name,
    label: `(GMT${tz.utcOffsetStr}) ${tz.name.replace(/_/g, " ")}`,
    offset: tz.utcOffset,
  }))
  .sort((a, b) => a.offset - b.offset);

// Validator function — used in client to normalize browser timezone
export function validateTimezone(tz: string): string {
  const found = ct.getTimezone(tz);
  // Use aliasOf if it exists (for deprecated timezones), otherwise use name
  return found ? (found.aliasOf || found.name) : "UTC";
}


export const COMPANY_SIZES = [
  { value: "1-10", label: "1-10 employees" },
  { value: "11-50", label: "11-50 employees" },
  { value: "51-200", label: "51-200 employees" },
  { value: "201-500", label: "201-500 employees" },
  { value: "501-1000", label: "501-1000 employees" },
  { value: "1001-5000", label: "1001-5000 employees" },
  { value: "5001+", label: "5001+ employees" },
];


export const INDUSTRIES = [
  { value: "ecommerce", label: "E-commerce" },
  { value: "retail", label: "Retail" },
  { value: "healthcare", label: "Healthcare" },
  { value: "education", label: "Education" },
  { value: "finance", label: "Finance & Banking" },
  { value: "real_estate", label: "Real Estate" },
  { value: "travel", label: "Travel & Hospitality" },
  { value: "food", label: "Food & Restaurant" },
  { value: "technology", label: "Technology" },
  { value: "manufacturing", label: "Manufacturing" },
  { value: "logistics", label: "Logistics & Transportation" },
  { value: "media", label: "Media & Entertainment" },
  { value: "consulting", label: "Consulting" },
  { value: "legal", label: "Legal Services" },
  { value: "nonprofit", label: "Non-profit" },
  { value: "government", label: "Government" },
  { value: "automotive", label: "Automotive" },
  { value: "fashion", label: "Fashion & Apparel" },
  { value: "beauty", label: "Beauty & Wellness" },
  { value: "sports", label: "Sports & Fitness" },
  { value: "other", label: "Other" },
];


export const getCountryByCode = (code: string) => {
  return COUNTRIES.find((c) => c.value === code);
};


export const getTimezonesByCountry = (countryCode: string) => {
  const timezones = ct.getTimezonesForCountry(countryCode);
  if (!timezones) return [];
  
  return timezones
    .map((tz: Timezone) => ({
      value: tz.name,
      label: `(GMT${tz.utcOffsetStr}) ${tz.name.replace(/_/g, " ")}`,
      offset: tz.utcOffset,
    }))
    .sort((a, b) => a.offset - b.offset);
};


export const getCountryFromTimezone = (timezone: string) => {
  const tz = ct.getTimezone(timezone);
  if (!tz || !tz.countries || tz.countries.length === 0) {
    // Return US as neutral global default instead of India
    return { countryId: "US", dialCode: "+1" };
  }
  
  const countryId = tz.countries[0];
  const countryData = COUNTRY_CODES.find((c) => c.id === countryId);
  
  return {
    countryId: countryId,
    dialCode: countryData?.code || "+1",
  };
};
