/**
 * Custom hook for managing phone input with country code selection
 */

import { useState } from "react";
import { getDefaultPhoneConfig, parsePhoneNumber, formatPhoneForStorage } from "@/lib/utils/phone";
import type { PhoneConfig } from "@/lib/utils/phone";

export interface UsePhoneInputReturn {
  // Phone value (without country code)
  phone: string;
  setPhone: (value: string) => void;
  
  // Phone configuration (country code, dial code, placeholder, maxLength)
  phoneConfig: PhoneConfig;
  setPhoneConfig: (config: PhoneConfig) => void;
  
  // Reset to default
  reset: (countryCode?: string) => void;
  
  // Load from full phone number (with country code)
  loadFromFullNumber: (fullPhone: string | null | undefined) => void;
  
  // Get formatted phone for storage (country code + number)
  getFormattedPhone: () => string | undefined;
}

/**
 * Hook for managing phone input with country code
 * 
 * @param initialCountryCode - Initial country code (default: "IN")
 * @returns Phone input state and helpers
 * 
 * @example
 * const phoneInput = usePhoneInput("IN");
 * 
 * // Load existing phone number
 * phoneInput.loadFromFullNumber("+919876543210");
 * 
 * // Get formatted phone for saving
 * const formatted = phoneInput.getFormattedPhone(); // "+919876543210"
 */
export function usePhoneInput(initialCountryCode: string = "IN"): UsePhoneInputReturn {
  const [phone, setPhone] = useState("");
  const [phoneConfig, setPhoneConfig] = useState<PhoneConfig>(() => 
    getDefaultPhoneConfig(initialCountryCode)
  );

  /**
   * Reset phone input to default country
   */
  const reset = (countryCode: string = "IN") => {
    setPhone("");
    setPhoneConfig(getDefaultPhoneConfig(countryCode));
  };

  /**
   * Load phone number from a full number (with country code)
   * Parses the number and separates country code from phone number
   */
  const loadFromFullNumber = (fullPhone: string | null | undefined) => {
    const parsed = parsePhoneNumber(fullPhone);
    setPhone(parsed.phoneNumber);
    setPhoneConfig({
      countryCode: parsed.countryCode,
      dialCode: parsed.dialCode,
      placeholder: getDefaultPhoneConfig(parsed.countryCode).placeholder,
      maxLength: getDefaultPhoneConfig(parsed.countryCode).maxLength,
    });
  };

  /**
   * Get the formatted phone number for storage (country code + number)
   */
  const getFormattedPhone = () => {
    return formatPhoneForStorage(phone, phoneConfig.dialCode);
  };

  return {
    phone,
    setPhone,
    phoneConfig,
    setPhoneConfig,
    reset,
    loadFromFullNumber,
    getFormattedPhone,
  };
}
