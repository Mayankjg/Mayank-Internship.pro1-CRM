/**
 * Example: How to migrate contact-list.container.tsx to use reusable phone utilities
 * 
 * This file shows the key changes needed to replace duplicated phone code
 * with the reusable hook and utilities.
 */

// ============================================================================
// STEP 1: Update Imports
// ============================================================================

// ❌ OLD - Remove these
import { parsePhoneNumber as parsePhone } from "libphonenumber-js";
import { getPhonePlaceholder, getPhoneMaxLength } from "@/lib/validators/auth";

// ✅ NEW - Add this
import { usePhoneInput } from "@/hooks/use-phone-input";


// ============================================================================
// STEP 2: Replace State Management
// ============================================================================

// ❌ OLD - Remove this (around line 50-70)
const [formPhone, setFormPhone] = useState("");
const [formMobile, setFormMobile] = useState("");

const [phoneConfig, setPhoneConfig] = useState({
  countryCode: "US",
  dialCode: "+1",
  placeholder: getPhonePlaceholder("US"),
  maxLength: getPhoneMaxLength("US"),
});

const [mobileConfig, setMobileConfig] = useState({
  countryCode: "US",
  dialCode: "+1",
  placeholder: getPhonePlaceholder("US"),
  maxLength: getPhoneMaxLength("US"),
});

// ✅ NEW - Replace with these two lines
const phoneInput = usePhoneInput("US");
const mobileInput = usePhoneInput("US");


// ============================================================================
// STEP 3: Remove the parsePhoneNumber Function
// ============================================================================

// ❌ OLD - Remove entire function (around 50+ lines)
const parsePhoneNumber = (fullPhone: string | null) => {
  if (!fullPhone) return { countryCode: "US", dialCode: "+1", phoneNumber: "" };
  // ... 50 lines of parsing logic
};

// ✅ NEW - No replacement needed! The hook handles this internally


// ============================================================================
// STEP 4: Update handleEditClick
// ============================================================================

// ❌ OLD
const handleEditClick = (contact: UIContact) => {
  setCurrentContact(contact);
  setFormFirstName(contact.first_name);
  setFormLastName(contact.last_name);
  setFormEmail(contact.email || "");
  
  // Parse phone and mobile to separate country code and number
  const parsedPhone = parsePhoneNumber(contact.phone);
  const parsedMobile = parsePhoneNumber(contact.mobile);
  
  setFormPhone(parsedPhone.phoneNumber);
  setFormMobile(parsedMobile.phoneNumber);
  
  setPhoneConfig({
    countryCode: parsedPhone.countryCode,
    dialCode: parsedPhone.dialCode,
    placeholder: getPhonePlaceholder(parsedPhone.countryCode),
    maxLength: getPhoneMaxLength(parsedPhone.countryCode),
  });
  
  setMobileConfig({
    countryCode: parsedMobile.countryCode,
    dialCode: parsedMobile.dialCode,
    placeholder: getPhonePlaceholder(parsedMobile.countryCode),
    maxLength: getPhoneMaxLength(parsedMobile.countryCode),
  });
  
  setFormCompany(contact.company || "");
  // ... rest of fields
  setIsFormOpen(true);
};

// ✅ NEW - Simplified
const handleEditClick = (contact: UIContact) => {
  setCurrentContact(contact);
  setFormFirstName(contact.first_name);
  setFormLastName(contact.last_name);
  setFormEmail(contact.email || "");
  
  // Load phone numbers - the hook handles everything!
  phoneInput.loadFromFullNumber(contact.phone);
  mobileInput.loadFromFullNumber(contact.mobile);
  
  setFormCompany(contact.company || "");
  // ... rest of fields
  setIsFormOpen(true);
};


// ============================================================================
// STEP 5: Update handleAddClick (Form Reset)
// ============================================================================

// ❌ OLD
const handleAddClick = () => {
  setCurrentContact(null);
  setFormFirstName("");
  setFormLastName("");
  setFormEmail("");
  setFormPhone("");
  setFormMobile("");
  // ... other fields
  
  // Reset phone configs to default
  setPhoneConfig({
    countryCode: "US",
    dialCode: "+1",
    placeholder: getPhonePlaceholder("US"),
    maxLength: getPhoneMaxLength("US"),
  });
  setMobileConfig({
    countryCode: "US",
    dialCode: "+1",
    placeholder: getPhonePlaceholder("US"),
    maxLength: getPhoneMaxLength("US"),
  });
  
  setIsFormOpen(true);
};

// ✅ NEW - Simplified
const handleAddClick = () => {
  setCurrentContact(null);
  setFormFirstName("");
  setFormLastName("");
  setFormEmail("");
  // ... other fields
  
  // Reset phone inputs
  phoneInput.reset("US");
  mobileInput.reset("US");
  
  setIsFormOpen(true);
};


// ============================================================================
// STEP 6: Update handleSaveContact (Form Submission)
// ============================================================================

// ❌ OLD
const handleSaveContact = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  const payload = {
    first_name: formFirstName.trim(),
    last_name: formLastName.trim(),
    email: formEmail.trim() || undefined,
    // Combine country_code and phone into a single phone field
    phone: formPhone.trim() ? `${phoneConfig.dialCode}${formPhone.trim()}` : undefined,
    mobile: formMobile.trim() ? `${mobileConfig.dialCode}${formMobile.trim()}` : undefined,
    // ... other fields
  };

  if (currentContact) {
    await contactService.update(orgId, currentContact.id, payload);
  } else {
    await createContact.mutateAsync(payload);
  }

  setIsFormOpen(false);
};

// ✅ NEW - Simplified
const handleSaveContact = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  const payload = {
    first_name: formFirstName.trim(),
    last_name: formLastName.trim(),
    email: formEmail.trim() || undefined,
    // Get formatted phone numbers - the hook handles everything!
    phone: phoneInput.getFormattedPhone(),
    mobile: mobileInput.getFormattedPhone(),
    // ... other fields
  };

  if (currentContact) {
    await contactService.update(orgId, currentContact.id, payload);
  } else {
    await createContact.mutateAsync(payload);
  }

  setIsFormOpen(false);
};


// ============================================================================
// STEP 7: Update ContactFormDialogPresenter Props
// ============================================================================

// ❌ OLD
<ContactFormDialogPresenter
  // ... other props
  formPhone={formPhone}
  formMobile={formMobile}
  phoneConfig={phoneConfig}
  mobileConfig={mobileConfig}
  onFormPhoneChange={setFormPhone}
  onFormMobileChange={setFormMobile}
  onPhoneConfigChange={setPhoneConfig}
  onMobileConfigChange={setMobileConfig}
/>

// ✅ NEW
<ContactFormDialogPresenter
  // ... other props
  formPhone={phoneInput.phone}
  formMobile={mobileInput.phone}
  phoneConfig={phoneInput.phoneConfig}
  mobileConfig={mobileInput.phoneConfig}
  onFormPhoneChange={phoneInput.setPhone}
  onFormMobileChange={mobileInput.setPhone}
  onPhoneConfigChange={phoneInput.setPhoneConfig}
  onMobileConfigChange={mobileInput.setPhoneConfig}
/>


// ============================================================================
// Summary of Benefits
// ============================================================================

/*
✅ Removed ~70 lines of duplicated code
✅ Single source of truth for phone logic
✅ Easier to maintain and update
✅ Consistent behavior across all forms
✅ Type-safe with TypeScript
✅ Tested and production-ready

Next steps:
1. Apply these changes to contact-list.container.tsx
2. Apply same changes to lead-list.container.tsx
3. Use `usePhoneInput` in any new forms that need phone input
*/
