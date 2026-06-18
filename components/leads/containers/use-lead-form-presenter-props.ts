import { COUNTRY_CODES } from "@/config/constants";
import { useLeadStore } from "@/stores/lead-store";
import type { UsePhoneInputReturn } from "@/hooks/use-phone-input";
import type { LeadFormDialogPresenterProps } from "../presenters/lead-form-dialog.presenter";

type ProductOption = NonNullable<LeadFormDialogPresenterProps["productOptions"]>[number];

interface UseLeadFormPresenterPropsOptions {
  phoneInput: UsePhoneInputReturn;
  mobileInput: UsePhoneInputReturn;
  productOptions: ProductOption[];
  onSubmit: LeadFormDialogPresenterProps["onSubmit"];
  isSubmitting: boolean;
}

export function useLeadFormPresenterProps({
  phoneInput,
  mobileInput,
  productOptions,
  onSubmit,
  isSubmitting,
}: UseLeadFormPresenterPropsOptions): LeadFormDialogPresenterProps {
  const {
    isFormOpen,
    formTitle,
    formStatus,
    formScore,
    formSource,
    formBudget,
    formCurrency,
    formExpectedClose,
    formNotes,
    formMetaIndustry,
    formMetaPriority,
    formFirstName,
    formLastName,
    formEmail,
    formCompany,
    formJobTitle,
    formContactSource,
    formProducts,
    setIsFormOpen,
    setFormTitle,
    setFormStatus,
    setFormSource,
    setFormBudget,
    setFormCurrency,
    setFormExpectedClose,
    setFormNotes,
    setFormMetaIndustry,
    setFormMetaPriority,
    setFormFirstName,
    setFormLastName,
    setFormEmail,
    setFormCompany,
    setFormJobTitle,
    setFormContactSource,
    addFormProduct,
    removeFormProduct,
    updateFormProduct,
  } = useLeadStore();

  return {
    isOpen: isFormOpen,
    onOpenChange: setIsFormOpen,
    formTitle,
    formStatus,
    formScore,
    formSource,
    formBudget,
    formCurrency,
    formExpectedClose,
    formNotes,
    formMetaIndustry,
    formMetaPriority,
    formFirstName,
    formLastName,
    formEmail,
    formPhone: phoneInput.phone,
    formMobile: mobileInput.phone,
    formCompany,
    formJobTitle,
    formContactSource,
    phoneConfig: phoneInput.phoneConfig,
    mobileConfig: mobileInput.phoneConfig,
    countryCodeOptions: COUNTRY_CODES,
    formProducts,
    productOptions,
    onFormTitleChange: setFormTitle,
    onFormStatusChange: setFormStatus,
    onFormSourceChange: setFormSource,
    onFormBudgetChange: setFormBudget,
    onFormCurrencyChange: setFormCurrency,
    onFormExpectedCloseChange: setFormExpectedClose,
    onFormNotesChange: setFormNotes,
    onFormMetaIndustryChange: setFormMetaIndustry,
    onFormMetaPriorityChange: setFormMetaPriority,
    onFormFirstNameChange: setFormFirstName,
    onFormLastNameChange: setFormLastName,
    onFormEmailChange: setFormEmail,
    onFormPhoneChange: phoneInput.setPhone,
    onFormMobileChange: mobileInput.setPhone,
    onFormCompanyChange: setFormCompany,
    onFormJobTitleChange: setFormJobTitle,
    onFormContactSourceChange: setFormContactSource,
    onPhoneConfigChange: phoneInput.setPhoneConfig,
    onMobileConfigChange: mobileInput.setPhoneConfig,
    onAddProduct: addFormProduct,
    onRemoveProduct: removeFormProduct,
    onProductChange: updateFormProduct,
    onSubmit,
    isSubmitting,
  };
}
