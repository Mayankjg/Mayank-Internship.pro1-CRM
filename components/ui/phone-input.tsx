"use client";

import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import {
    getCountries,
    getCountryCallingCode,
    parsePhoneNumberFromString,
    validatePhoneNumberLength,
    type CountryCode,
} from "libphonenumber-js";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

// ═══════════════════════════════════════════════════════════════════════
// COUNTRY-AWARE PHONE INPUT
// ═══════════════════════════════════════════════════════════════════════
// Features:
//   - Searchable country dropdown with dial codes
//   - Auto-prefixes dial code when country changes
//   - Validates phone length per country
//   - Outputs E.164 format phone + ISO country code
// ═══════════════════════════════════════════════════════════════════════

interface CountryOption {
    code: CountryCode;
    dialCode: string;
    label: string;
    isPriority: boolean;
}

/** India first, then common countries, then rest alphabetically */
const PRIORITY_COUNTRIES: CountryCode[] = [
    "IN", "US", "GB", "CA", "AU", "DE", "FR", "SG", "AE", "SA",
];

const regionNames =
    typeof Intl !== "undefined" && typeof Intl.DisplayNames === "function"
        ? new Intl.DisplayNames(["en"], { type: "region" })
        : null;

/** Convert ISO country code (e.g. "US") to flag emoji (e.g. 🇺🇸) */
function countryToFlag(code: string): string {
    if (!code || code.length !== 2) return "";
    return [...code]
        .map((c) => String.fromCodePoint(0x1f1a5 + c.toUpperCase().charCodeAt(0)))
        .join("");
}

/** Allowed: digits, leading +, common grouping/separator symbols (no letters). */
const PHONE_DISALLOWED_CHARS = /[^\d+()\s.\-]/g;

function sanitizePhoneInputChars(raw: string): string {
    return raw.replace(PHONE_DISALLOWED_CHARS, "");
}

function countDigits(s: string): number {
    return (s.match(/\d/g) ?? []).length;
}

function removeLastDigit(s: string): string {
    for (let i = s.length - 1; i >= 0; i--) {
        const ch = s[i];
        if (ch && /\d/.test(ch)) {
            return s.slice(0, i) + s.slice(i + 1);
        }
    }
    return s;
}

/** E.164 allows at most 15 digits total (country code + national significant digits). */
function enforceE164MaxDigits(s: string, maxTotalDigits = 15): string {
    let result = s;
    let guard = 0;
    while (countDigits(result) > maxTotalDigits && guard++ < 32) {
        const next = removeLastDigit(result);
        if (next === result) break;
        result = next;
    }
    return result;
}

function truncatePhoneToCountryMax(sanitized: string, country: CountryCode): string {
    let result = enforceE164MaxDigits(sanitized);
    let guard = 0;
    while (validatePhoneNumberLength(result, country) === "TOO_LONG" && guard++ < 40) {
        const next = removeLastDigit(result);
        if (next === result) break;
        result = next;
    }
    return result;
}

function buildCountryList(): CountryOption[] {
    const all = getCountries();
    const prioritySet = new Set(PRIORITY_COUNTRIES);
    const options: CountryOption[] = all.map((code) => ({
        code,
        dialCode: `+${getCountryCallingCode(code)}`,
        label: regionNames?.of(code) ?? code,
        isPriority: prioritySet.has(code),
    }));

    // Stable sort: priority countries first (in PRIORITY_COUNTRIES order), then alpha
    const priorityIndex = new Map(PRIORITY_COUNTRIES.map((code, i) => [code, i]));
    options.sort((a, b) => {
        const aP = a.isPriority ? 0 : 1;
        const bP = b.isPriority ? 0 : 1;
        if (aP !== bP) return aP - bP;
        if (a.isPriority && b.isPriority) {
            return (priorityIndex.get(a.code) ?? 0) - (priorityIndex.get(b.code) ?? 0);
        }
        return a.label.localeCompare(b.label);
    });

    return options;
}

interface PhoneInputProps {
    /** Current phone value (E.164 or raw) */
    value: string;
    /** ISO country code (e.g. "US", "IN") */
    countryCode?: string;
    /** Called when phone value changes */
    onChange: (phone: string, countryCode: string) => void;
    /** Disabled state */
    disabled?: boolean;
    /** Optional className */
    className?: string;
    /** Optional className for country selector button */
    countryButtonClassName?: string;
    /** Optional className for phone input */
    inputClassName?: string;
    /** Placeholder */
    placeholder?: string;
    /** Whether to render built-in green/red validation styling */
    showValidationState?: boolean;
}

export function PhoneInput({
    value,
    countryCode = "IN",
    onChange,
    disabled = false,
    className,
    countryButtonClassName,
    inputClassName,
    placeholder = "Enter phone number",
    showValidationState = true,
}: PhoneInputProps) {
    const countries = useMemo(() => buildCountryList(), []);
    const [search, setSearch] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);

    const selectedCountry = useMemo(() => {
        const normalized = (countryCode || "IN").toUpperCase() as CountryCode;
        if (countries.some((country) => country.code === normalized)) {
            return normalized;
        }

        return countries[0]?.code || "IN";
    }, [countries, countryCode]);

    const selectedOption = useMemo(
        () => countries.find((c) => c.code === selectedCountry) ?? countries[0],
        [countries, selectedCountry],
    );

    /** National number for display (strip country code prefix from value) */
    const displayValue = useMemo(() => {
        if (!value) return "";
        const parsed = parsePhoneNumberFromString(value, selectedCountry);
        if (parsed) {
            return String(parsed.nationalNumber);
        }
        const dialCode = selectedOption?.dialCode || "";
        if (dialCode && value.startsWith(dialCode)) {
            return value.slice(dialCode.length);
        }
        return value;
    }, [value, selectedCountry, selectedOption]);

    const filteredCountries = useMemo(() => {
        if (!search) return countries;
        const q = search.toLowerCase();
        return countries.filter(
            (c) =>
                c.label.toLowerCase().includes(q) ||
                c.code.toLowerCase().includes(q) ||
                c.dialCode.includes(q),
        );
    }, [countries, search]);

    // Close dropdown on outside click
    useEffect(() => {
        if (!isOpen) return;

        function handleClickOutside(event: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
                setSearch("");
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [isOpen]);

    // Focus search input when dropdown opens
    useEffect(() => {
        if (isOpen) {
            window.requestAnimationFrame(() => {
                searchInputRef.current?.focus();
            });
        }
    }, [isOpen]);

    const handleCountrySelect = useCallback(
        (code: CountryCode) => {
            setIsOpen(false);
            setSearch("");
            const dialCode = `+${getCountryCallingCode(code)}`;
            // If current value starts with a different dial code, replace it
            const cleaned = value.replace(/^\+\d+\s?/, "");
            const sanitizedCleaned = sanitizePhoneInputChars(cleaned);
            const combined = sanitizedCleaned ? `${dialCode}${sanitizedCleaned}` : "";
            onChange(truncatePhoneToCountryMax(combined, code), code);
        },
        [value, onChange],
    );

    const handlePhoneChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            let sanitized = sanitizePhoneInputChars(e.target.value);
            const dialCode = selectedOption?.dialCode || "";

            // If user pasted a full international number starting with +, use it as-is
            if (sanitized.startsWith("+")) {
                onChange(truncatePhoneToCountryMax(sanitized, selectedCountry), selectedCountry);
                return;
            }

            // Strip accidental leading dial code from input so we don't double-prefix
            if (dialCode && sanitized.startsWith(dialCode)) {
                sanitized = sanitized.slice(dialCode.length);
            }
            sanitized = sanitized.replace(/^\+/, "");

            const combined = sanitized ? `${dialCode}${sanitized}` : "";
            onChange(truncatePhoneToCountryMax(combined, selectedCountry), selectedCountry);
        },
        [onChange, selectedCountry, selectedOption],
    );

    // Validation hint
    const isValid = useMemo(() => {
        if (!value) return null;
        const parsed = parsePhoneNumberFromString(value, selectedCountry);
        return parsed?.isValid() ?? false;
    }, [value, selectedCountry]);

    // Find the boundary between priority and non-priority countries for visual separator
    const priorityBoundaryIndex = useMemo(() => {
        if (search) return -1; // Don't show separator when filtering
        const idx = filteredCountries.findIndex((c) => !c.isPriority);
        return idx > 0 ? idx : -1;
    }, [filteredCountries, search]);

    return (
        <div className={cn("flex gap-1.5", className)}>
            {/* Country Selector */}
            <div className="relative shrink-0" ref={containerRef}>
                <button
                    type="button"
                    disabled={disabled}
                    onClick={() => { setIsOpen(!isOpen); setSearch(""); }}
                    className={cn(
                        "flex items-center gap-1.5 h-11 min-h-11 px-3 border rounded-lg border-gray-300 bg-background text-sm whitespace-nowrap",
                        "hover:bg-accent/50 transition-colors min-w-[108px] justify-between",
                        disabled && "opacity-50 cursor-not-allowed",
                        isOpen && "border-primary ring-2 ring-primary/20",
                        countryButtonClassName,
                    )}
                >
                    <span className="text-base leading-none" title={selectedOption.label}>
                        {countryToFlag(selectedOption.code)}
                    </span>
                    <span className="text-sm font-medium text-gray-700">{selectedOption.dialCode}</span>
                    <svg
                        className={cn(
                            "h-3 w-3 text-gray-400 transition-transform duration-200",
                            isOpen && "rotate-180",
                        )}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                    </svg>
                </button>

                {isOpen && (
                    <div
                        className="absolute left-0 z-50 mt-1 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden"
                        style={{ width: "min(22rem, 90vw)" }}
                    >
                        {/* Search */}
                        <div className="p-2.5 border-b border-gray-100">
                            <Input
                                ref={searchInputRef}
                                placeholder="Search country or dial code..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="h-9 text-sm rounded-lg border-gray-200 shadow-none focus-visible:ring-1"
                                onKeyDown={(e) => {
                                    if (e.key === "Escape") {
                                        e.preventDefault();
                                        setIsOpen(false);
                                        setSearch("");
                                    }
                                }}
                            />
                        </div>

                        {/* Country List */}
                        <div className="overflow-y-auto max-h-[280px] py-1">
                            {filteredCountries.length === 0 ? (
                                <p className="px-4 py-4 text-sm text-gray-400 text-center">No countries found</p>
                            ) : (
                                filteredCountries.map((c, index) => {
                                    const isSelected = c.code === selectedCountry;
                                    const showSeparator = index === priorityBoundaryIndex;
                                    return (
                                        <div key={c.code}>
                                            {showSeparator && (
                                                <div className="mx-3 my-1 border-t border-gray-100" />
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => handleCountrySelect(c.code)}
                                                className={cn(
                                                    "flex items-center gap-3 w-full px-3 py-2 text-sm transition-colors text-left",
                                                    isSelected
                                                        ? "bg-teal-50 text-teal-800"
                                                        : "hover:bg-gray-50 text-gray-700",
                                                )}
                                            >
                                                <span className="text-lg shrink-0 w-7 text-center leading-none">
                                                    {countryToFlag(c.code)}
                                                </span>
                                                <span className={cn("flex-1 truncate", isSelected && "font-medium")}>
                                                    {c.label}
                                                </span>
                                                <span className={cn(
                                                    "text-xs shrink-0 tabular-nums min-w-[3.5rem] text-right",
                                                    isSelected ? "text-teal-600 font-medium" : "text-gray-400",
                                                )}>
                                                    {c.dialCode}
                                                </span>
                                                <span className="w-4 shrink-0 flex justify-center">
                                                    {isSelected && (
                                                        <Check className="h-3.5 w-3.5 text-teal-600" />
                                                    )}
                                                </span>
                                            </button>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Phone Number Input */}
            <div className="relative flex-1 min-w-0">
                <Input
                    type="tel"
                    value={displayValue}
                    onChange={handlePhoneChange}
                    disabled={disabled}
                    placeholder={placeholder}
                    className={cn(
                        "h-11",
                        showValidationState && isValid === false && value && "border-red-300 focus-visible:ring-red-300",
                        showValidationState && isValid === true && "border-green-300 focus-visible:ring-green-300",
                        inputClassName,
                    )}
                />
            </div>
        </div>
    );
}
