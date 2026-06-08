"use client";

import { Input } from "@/components/ui/input";
import { SearchableCountryCode } from "@/components/ui/searchable-country-code";
import { COUNTRY_CODES } from "@/config/constants";
import { getDefaultPhoneConfig } from "@/lib/utils/phone";
import type { PhoneConfig } from "@/lib/utils/phone";
import type { CountryCodeOption } from "@/components/ui/searchable-country-code";

export interface PhoneInputProps {
  // Phone value (without country code)
  value: string;
  onChange: (value: string) => void;

  // Phone configuration
  phoneConfig: PhoneConfig;
  onPhoneConfigChange: (config: PhoneConfig) => void;

  // Optional props
  countryCodeOptions?: CountryCodeOption[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  required?: boolean;

  // Styling
  inputHeight?: string;
  countryCodeWidth?: string;
}

/**
 * Reusable phone input component with country code selector
 * 
 * @example
 * <PhoneInput
 *   value={phone}
 *   onChange={setPhone}
 *   phoneConfig={phoneConfig}
 *   onPhoneConfigChange={setPhoneConfig}
 * />
 */
export function PhoneInput({
  value,
  onChange,
  phoneConfig,
  onPhoneConfigChange,
  countryCodeOptions = COUNTRY_CODES,
  placeholder,
  disabled = false,
  className = "",
  required = false,
  inputHeight = "h-11",
  countryCodeWidth = "w-28",
}: PhoneInputProps) {
  return (
    <div className={`flex gap-2 ${className}`}>
      <div className={`${countryCodeWidth} flex-shrink-0`}>
        <SearchableCountryCode
          options={countryCodeOptions}
          value={phoneConfig.countryCode}
          onValueChange={(id, code) => {
            const config = getDefaultPhoneConfig(id);
            onPhoneConfigChange({
              ...config,
              dialCode: code,
            });
            onChange(""); // Clear phone input when country changes
          }}
          disabled={disabled}
          className={`[&>div]:!${inputHeight}`}
        />
      </div>
      <Input
        type="tel"
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || phoneConfig.placeholder}
        maxLength={phoneConfig.maxLength}
        disabled={disabled}
        required={required}
        className={`${inputHeight} border-[#e2e6f0] rounded-lg text-sm bg-white flex-1`}
        onKeyDown={(e) => {
          // Allow only numbers and navigation keys
          const allowed =
            /[0-9]/.test(e.key) ||
            ["Backspace", "Delete", "Tab", "ArrowLeft", "ArrowRight", "Home", "End"].includes(
              e.key
            );
          if (!allowed) e.preventDefault();
        }}
      />
    </div>
  );
}
