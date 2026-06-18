import { useLeadStore } from "@/stores/lead-store";
import type { LeadCreateFormValues } from "@/types";
import type { useCreateLead } from "@/hooks/use-lead";
import type { UsePhoneInputReturn } from "@/hooks/use-phone-input";

type CreateLeadMutation = ReturnType<typeof useCreateLead>;

interface UseLeadFormActionsOptions {
  createLead: CreateLeadMutation;
  phoneInput: UsePhoneInputReturn;
  mobileInput: UsePhoneInputReturn;
}

export function useLeadFormActions({
  createLead,
  phoneInput,
  mobileInput,
}: UseLeadFormActionsOptions) {
  const {
    resetLeadForm,
    setIsFormOpen,
  } = useLeadStore();

  const handleAddLeadClick = () => {
    resetLeadForm();
    phoneInput.reset("IN");
    mobileInput.reset("IN");
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (values: LeadCreateFormValues) => {
    const meta: Record<string, unknown> = {};
    if (values.formMetaIndustry.trim()) meta.industry = values.formMetaIndustry.trim();
    if (values.formMetaPriority)        meta.priority = values.formMetaPriority;

    const products = values.formProducts
      .filter((product) => product.product_id.trim())
      .map((product) => ({
        product_id: product.product_id.trim(),
        quantity:   Number(product.quantity) || 1,
        ...(product.unit_price !== "" ? { unit_price: Number(product.unit_price) } : {}),
        ...(product.discount   !== "" ? { discount:   Number(product.discount)   } : {}),
        ...(product.note.trim()       ? { note:        product.note.trim()        } : {}),
      }));

    const payload = {
      title: values.formTitle.trim(),
      contact: {
        first_name: values.formFirstName.trim(),
        last_name:  values.formLastName.trim(),
        email:      values.formEmail.trim() || undefined,
        phone:      phoneInput.getFormattedPhone(),
        mobile:     mobileInput.getFormattedPhone(),
        company:    values.formCompany.trim() || undefined,
        job_title:  values.formJobTitle.trim() || undefined,
        source:     values.formContactSource.trim() || undefined,
      },
      ...(values.formStatus               ? { status:         values.formStatus                               } : {}),
      ...(values.formScore !== ""         ? { score:          Number(values.formScore)                        } : {}),
      ...(values.formSource.trim()        ? { source:         values.formSource.trim()                        } : {}),
      ...(values.formBudget !== ""        ? { budget:         Number(values.formBudget)                       } : {}),
      ...(values.formCurrency             ? { currency:       values.formCurrency                             } : {}),
      ...(values.formExpectedClose        ? { expected_close: new Date(values.formExpectedClose).toISOString() } : {}),
      ...(values.formNotes.trim()         ? { notes:          values.formNotes.trim()                         } : {}),
      ...(Object.keys(meta).length        ? { meta                                                           } : {}),
      ...(products.length                 ? { products                                                       } : {}),
    };

    try {
      await createLead.mutateAsync(payload);
      setIsFormOpen(false);
    } catch (error) {
      console.error("Failed to create lead:", error);
    }
  };

  return {
    handleAddLeadClick,
    handleFormSubmit,
  };
}
