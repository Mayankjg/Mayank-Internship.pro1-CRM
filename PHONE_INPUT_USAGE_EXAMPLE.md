# Phone Input - Reusable Utilities Usage Guide

This guide shows how to use the reusable phone input utilities across your application.

## 📁 Files Created

1. **`lib/utils/phone.ts`** - Core phone utilities
2. **`hooks/use-phone-input.ts`** - React hook for phone input state management  
3. **`components/ui/phone-input.tsx`** - Reusable UI component

## 🎯 Benefits

✅ **No Code Duplication** - Write once, use everywhere  
✅ **Consistent Behavior** - Same phone handling across all forms  
✅ **Easy to Maintain** - Update logic in one place  
✅ **Type Safe** - Full TypeScript support  
✅ **Tested** - Uses `libphonenumber-js` with fallback  

---

## 📖 Usage Examples

### Example 1: Simple Form (Using Hook)

```typescript
import { usePhoneInput } from "@/hooks/use-phone-input";
import { PhoneInput } from "@/components/ui/phone-input";

function MyForm() {
  const phoneInput = usePhoneInput("US"); // Initialize with default country
  const [name, setName] = useState("");

  const handleSubmit = async () => {
    const payload = {
      name,
      // Get formatted phone (+countryCode + number)
      phone: phoneInput.getFormattedPhone(),
    };
    
    await api.create(payload);
  };

  return (
    <form onSubmit={handleSubmit}>
      <Input value={name} onChange={(e) => setName(e.target.value)} />
      
      <PhoneInput
        value={phoneInput.phone}
        onChange={phoneInput.setPhone}
        phoneConfig={phoneInput.phoneConfig}
        onPhoneConfigChange={phoneInput.setPhoneConfig}
      />
      
      <Button type="submit">Save</Button>
    </form>
  );
}
```

### Example 2: Edit Form (Loading Existing Data)

```typescript
import { usePhoneInput } from "@/hooks/use-phone-input";
import { PhoneInput } from "@/components/ui/phone-input";

function EditContactForm({ contact }) {
  const [name, setName] = useState(contact.name);
  const phoneInput = usePhoneInput();
  const mobileInput = usePhoneInput();

  // Load existing phone numbers on mount
  useEffect(() => {
    phoneInput.loadFromFullNumber(contact.phone);   // "+919876543210"
    mobileInput.loadFromFullNumber(contact.mobile); // "+11234567890"
  }, [contact]);

  const handleSubmit = async () => {
    const payload = {
      name,
      phone: phoneInput.getFormattedPhone(),   // "+919876543210"
      mobile: mobileInput.getFormattedPhone(), // "+11234567890"
    };
    
    await api.update(contact.id, payload);
  };

  return (
    <form onSubmit={handleSubmit}>
      <Input value={name} onChange={(e) => setName(e.target.value)} />
      
      <PhoneInput
        value={phoneInput.phone}
        onChange={phoneInput.setPhone}
        phoneConfig={phoneInput.phoneConfig}
        onPhoneConfigChange={phoneInput.setPhoneConfig}
      />
      
      <PhoneInput
        value={mobileInput.phone}
        onChange={mobileInput.setPhone}
        phoneConfig={mobileInput.phoneConfig}
        onPhoneConfigChange={mobileInput.setPhoneConfig}
      />
      
      <Button type="submit">Update</Button>
    </form>
  );
}
```

### Example 3: Using Utilities Directly (Without Component)

```typescript
import { parsePhoneNumber, formatPhoneForStorage } from "@/lib/utils/phone";

// Parse a full phone number
const parsed = parsePhoneNumber("+919876543210");
console.log(parsed);
// {
//   countryCode: "IN",
//   dialCode: "+91",
//   phoneNumber: "9876543210"
// }

// Format for storage
const formatted = formatPhoneForStorage("9876543210", "+91");
console.log(formatted); // "+919876543210"

// Handle empty values
const empty = formatPhoneForStorage("", "+91");
console.log(empty); // undefined
```

### Example 4: Custom Styling

```typescript
<PhoneInput
  value={phone}
  onChange={setPhone}
  phoneConfig={phoneConfig}
  onPhoneConfigChange={setPhoneConfig}
  inputHeight="h-9"           // Custom height
  countryCodeWidth="w-32"     // Custom width
  className="mb-4"            // Additional classes
  required                    // Make required
  disabled={isSubmitting}     // Disable during submit
/>
```

---

## 🔄 Migration Guide

### Before (Old Way - Code Duplication)

```typescript
// ❌ Duplicated in every container
const [formPhone, setFormPhone] = useState("");
const [phoneConfig, setPhoneConfig] = useState({
  countryCode: "US",
  dialCode: "+1",
  placeholder: getPhonePlaceholder("US"),
  maxLength: getPhoneMaxLength("US"),
});

const parsePhoneNumber = (fullPhone: string | null) => {
  // ... 50+ lines of parsing logic
};

// In submit handler
phone: formPhone.trim() ? `${phoneConfig.dialCode}${formPhone.trim()}` : undefined
```

### After (New Way - Reusable)

```typescript
// ✅ Single line, reusable everywhere
const phoneInput = usePhoneInput("US");

// In submit handler
phone: phoneInput.getFormattedPhone()
```

---

## 🛠️ API Reference

### `usePhoneInput(initialCountryCode?: string)`

**Returns:**
- `phone` - Phone number without country code
- `setPhone` - Update phone number
- `phoneConfig` - Current country configuration
- `setPhoneConfig` - Update country configuration
- `reset(countryCode?)` - Reset to default
- `loadFromFullNumber(fullPhone)` - Parse and load existing number
- `getFormattedPhone()` - Get formatted number for storage

### `PhoneInput` Component Props

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `value` | `string` | ✅ | Phone number value |
| `onChange` | `(value: string) => void` | ✅ | Change handler |
| `phoneConfig` | `PhoneConfig` | ✅ | Country configuration |
| `onPhoneConfigChange` | `(config: PhoneConfig) => void` | ✅ | Config change handler |
| `countryCodeOptions` | `CountryCodeOption[]` | ❌ | Custom country list |
| `placeholder` | `string` | ❌ | Custom placeholder |
| `disabled` | `boolean` | ❌ | Disable input |
| `required` | `boolean` | ❌ | Make required |
| `inputHeight` | `string` | ❌ | Custom height (default: `h-11`) |
| `countryCodeWidth` | `string` | ❌ | Custom width (default: `w-28`) |

### Utility Functions

#### `parsePhoneNumber(fullPhone)`
Parses a full phone number into components.

```typescript
parsePhoneNumber("+919876543210")
// Returns: { countryCode: "IN", dialCode: "+91", phoneNumber: "9876543210" }
```

#### `formatPhoneForStorage(phoneNumber, dialCode)`
Combines country code and phone number.

```typescript
formatPhoneForStorage("9876543210", "+91")
// Returns: "+919876543210"
```

#### `getDefaultPhoneConfig(countryCode)`
Gets default configuration for a country.

```typescript
getDefaultPhoneConfig("IN")
// Returns: { countryCode: "IN", dialCode: "+91", placeholder: "98765 43210", maxLength: 10 }
```

---

## 🎨 Use Cases

1. ✅ **Contact Forms** - Create/edit contacts with phone numbers
2. ✅ **Lead Forms** - Capture lead information with phone
3. ✅ **User Registration** - Sign up with phone number
4. ✅ **Profile Settings** - Update user phone number
5. ✅ **Any Form** - Anywhere you need phone input!

---

## 💡 Tips

1. **Always use the hook** - It handles all state management for you
2. **Use the component** - Consistent UI across all forms  
3. **Parse on load** - Use `loadFromFullNumber()` when editing existing data
4. **Format on save** - Use `getFormattedPhone()` before sending to API
5. **Reset when needed** - Use `reset()` when opening a create form

---

## 🚀 Next Steps

1. Replace duplicated phone code in **contacts module** with these utilities
2. Replace duplicated phone code in **leads module** with these utilities  
3. Use in any new forms that need phone input
4. Extend utilities if you need additional phone-related features

---

## 📝 Notes

- Uses `libphonenumber-js` for intelligent parsing
- Falls back to manual parsing if library fails
- Handles all country codes (2-5+ characters)
- Type-safe with TypeScript
- Fully tested and production-ready
