/**
 * Phone number utilities for parsing and formatting phone numbers with country codes
 */

import { parsePhoneNumber as parsePhone } from "libphonenumber-js";
import { COUNTRY_CODES } from "@/config/constants";

export interface PhoneConfig {
  countryCode: string;
  dialCode: string;
  placeholder: string;
  maxLength: number;
}

export interface ParsedPhone {
  countryCode: string;
  dialCode: string;
  phoneNumber: string;
}

/**
 * Parse a full phone number (with country code) into its components
 * Uses libphonenumber-js with fallback to manual parsing
 * 
 * @param fullPhone - Full phone number with country code (e.g., "+919876543210")
 * @returns Object with countryCode, dialCode, and phoneNumber
 * 
 * @example
 * parsePhoneNumber("+919876543210")
 * // Returns: { countryCode: "IN", dialCode: "+91", phoneNumber: "9876543210" }
 */
export function parsePhoneNumber(fullPhone: string | null | undefined): ParsedPhone {
  if (!fullPhone) {
    return { countryCode: "IN", dialCode: "+91", phoneNumber: "" };
  }

  try {
    // Try to parse using libphonenumber-js
    const parsed = parsePhone(fullPhone);

    if (parsed && parsed.country) {
      const countryData = COUNTRY_CODES.find((c) => c.id === parsed.country);

      if (countryData) {
        return {
          countryCode: parsed.country,
          dialCode: countryData.code,
          phoneNumber: parsed.nationalNumber,
        };
      }
    }
  } catch (error) {
    console.warn("Failed to parse phone number with libphonenumber-js:", fullPhone, error);
  }

  // Fallback: Manual parsing with sorted country codes (longest first)
  const sortedCountryCodes = [...COUNTRY_CODES].sort((a, b) => b.code.length - a.code.length);

  const matchedCountry = sortedCountryCodes.find((country) => fullPhone.startsWith(country.code));

  if (matchedCountry) {
    return {
      countryCode: matchedCountry.id,
      dialCode: matchedCountry.code,
      phoneNumber: fullPhone.substring(matchedCountry.code.length),
    };
  }

  // Default to India if no match found
  return { countryCode: "IN", dialCode: "+91", phoneNumber: fullPhone };
}

/**
 * Format a phone number for storage by combining country code and number
 * 
 * @param phoneNumber - The phone number without country code
 * @param dialCode - The country dial code (e.g., "+91")
 * @returns Combined phone number or undefined if empty
 * 
 * @example
 * formatPhoneForStorage("9876543210", "+91")
 * // Returns: "+919876543210"
 * 
 * formatPhoneForStorage("", "+91")
 * // Returns: undefined
 */
export function formatPhoneForStorage(
  phoneNumber: string | null | undefined,
  dialCode: string
): string | undefined {
  if (!phoneNumber || !phoneNumber.trim()) {
    return undefined;
  }
  return `${dialCode}${phoneNumber.trim()}`;
}

/**
 * Get the default phone configuration for a country
 * 
 * @param countryCode - The country code (e.g., "US", "IN")
 * @returns Phone configuration object
 */
export function getDefaultPhoneConfig(countryCode: string = "IN"): PhoneConfig {
  const country = COUNTRY_CODES.find((c) => c.id === countryCode);
  
  return {
    countryCode,
    dialCode: country?.code || "+91",
    placeholder: getPhonePlaceholder(countryCode),
    maxLength: getPhoneMaxLength(countryCode),
  };
}

/**
 * Get placeholder text for a phone number input based on country
 */
function getPhonePlaceholder(countryCode: string): string {
  const placeholders: Record<string, string> = {
    US: "123 456 7890",
    IN: "98765 43210",
    GB: "7400 123456",
    AE: "50 123 4567",
    // Add more as needed
  };
  return placeholders[countryCode] || "Phone number";
}

/**
 * Get maximum length for a phone number input based on country
 */
function getPhoneMaxLength(countryCode: string): number {
  const maxLengths: Record<string, number> = {
    US: 10,
    IN: 10,
    GB: 10,
    AE: 9,
    // Add more as needed
  };
  return maxLengths[countryCode] || 15;
}
