import { z } from "zod";
import { parsePhoneNumber, isValidPhoneNumber, getExampleNumber, CountryCode } from "libphonenumber-js/min";
import examples from "libphonenumber-js/mobile/examples";

/* =========================
   Helper Functions
========================= */

// Get phone placeholder based on country code
export const getPhonePlaceholder = (countryId: string): string => {
  try {
    const example = getExampleNumber(countryId as CountryCode, examples);
    if (example) {
      // Return national format without country code
      return example.formatNational();
    }
  } catch {
    // Fallback
  }
  return "Enter phone number";
};

// Get max length for phone number based on country
export const getPhoneMaxLength = (countryId: string): number => {
  try {
    const example = getExampleNumber(countryId as CountryCode, examples);
    if (example) {
      // Get the national number (without country code) and return its length
      return example.nationalNumber.length;
    }
  } catch {
    // Fallback
  }
  return 15; // Default max length
};

// Map dial code to country code (e.g., "+1" -> "US")
// @deprecated This function is unused and ignores dialCode parameter. Consider removing.
export const getCountryCodeFromDialCode = (dialCode: string, countryId: string): CountryCode => {
  return countryId as CountryCode;
};

/* =========================
   Base Field Schemas
========================= */

const nameSchema = z
  .string()
  .trim()
  .min(1, "Name is required")
  .max(255);

const emailSchema = z
  .string()
  .trim()
  .min(1, "Email is required")
  .email("Invalid email address");

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password must be at most 128 characters")
  .regex(/[A-Z]/, "Must contain at least 1 uppercase letter")
  .regex(/[0-9]/, "Must contain at least 1 number")
  .regex(/[^A-Za-z0-9]/, "Must contain at least 1 special character");

const organizationNameSchema = z
  .string()
  .trim()
  .min(2, "Organization name must be at least 2 characters")
  .max(255);

const otpSchema = z
  .string()
  .regex(/^\d{6}$/, "OTP must be 6 digits");

const phoneSchema = z
  .string()
  .optional();

const countryCodeSchema = z
  .string()
  .trim()
  .min(1, "Country code is required");

/* =========================
   Auth Schemas
========================= */

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  phone: phoneSchema,
  country_code: countryCodeSchema.optional(),
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const verifyOtpSchema = z.object({
  email: emailSchema,
  otp: otpSchema,
});

export const newPasswordSchema = z
  .object({
    password: passwordSchema,
    confirm_password: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

/* =========================
   Types
========================= */

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
export type VerifyOtpFormData = z.infer<typeof verifyOtpSchema>;
export type NewPasswordFormData = z.infer<typeof newPasswordSchema>;
