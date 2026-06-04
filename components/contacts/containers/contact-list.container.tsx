"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { Phone } from "lucide-react";
import { ContactHeaderPresenter } from "../presenters/contact-header.presenter";
import { ContactSearchPresenter } from "../presenters/contact-search.presenter";
import { ContactTablePresenter } from "../presenters/contact-table.presenter";
import { ContactFormDialogPresenter } from "../presenters/contact-form-dialog.presenter";
import { ContactDeleteDialogPresenter } from "../presenters/contact-delete-dialog.presenter";
import { useContacts, useCreateContact, useUpdateContact, useDeleteContact } from "@/hooks/use-contact";
import { useOrgStore } from "@/stores/org-store";
import { COUNTRY_CODES } from "@/config/constants";
import { getPhonePlaceholder, getPhoneMaxLength } from "@/lib/validators/auth";
import type { UIContact } from "@/types/contact";

export function ContactListContainer() {
  // Get organization ID from store
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId = activeOrg?.id || "";

  // Use the real contacts hooks
  const contactsQuery = useContacts(orgId);
  const contacts = contactsQuery.data?.contacts || [];
  const pagination = contactsQuery.data?.pagination;
  const createContact = useCreateContact(orgId);
  const updateContact = useUpdateContact(orgId);
  const deleteContactMutation = useDeleteContact(orgId);

  // Filters State
  const [searchQuery, setSearchQuery] = useState("");
  const [stageFilter, setStageFilter] = useState("all");
  const [sortField, setSortField] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [activeOnly, setActiveOnly] = useState(false);

  // Table Row Selection State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);

  // Modal States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [currentContact, setCurrentContact] = useState<UIContact | null>(null);

  // Form Field States
  const [formFirstName, setFormFirstName] = useState("");
  const [formLastName, setFormLastName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formMobile, setFormMobile] = useState("");
  const [formCompany, setFormCompany] = useState("");
  const [formJobTitle, setFormJobTitle] = useState("");
  const [formWebsite, setFormWebsite] = useState("");
  const [formSource, setFormSource] = useState("");
  const [formLinkedinUrl, setFormLinkedinUrl] = useState("");
  const [formAddress, setFormAddress] = useState("");
  const [formNotes, setFormNotes] = useState("");
  const [formActive, setFormActive] = useState(true);

  // Phone configuration state for country codes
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

  // Delete dialog State
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteContact, setDeleteContact] = useState<UIContact | null>(null);

  // Filtered and Sorted contacts
  const filteredSortedContacts = useMemo(() => {
    if (!contacts) return [];
    
    return contacts
      .filter((contact) => {
        const matchesSearch =
          contact.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (contact.email?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false) ||
          (contact.phone?.includes(searchQuery) ?? false) ||
          (contact.mobile?.includes(searchQuery) ?? false) ||
          (contact.company?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);
        
        // Note: UIContact doesn't have 'stage' field, so we'll skip stage filtering for now
        const matchesStage = stageFilter === "all";
        
        const matchesActive = !activeOnly || contact.is_active;
        return matchesSearch && matchesStage && matchesActive;
      })
      .sort((a, b) => {
        // Map sortField to actual UIContact fields
        let fieldA: string | number | null = "";
        let fieldB: string | number | null = "";
        
        switch (sortField) {
          case "name":
            fieldA = a.full_name;
            fieldB = b.full_name;
            break;
          case "email":
            fieldA = a.email || "";
            fieldB = b.email || "";
            break;
          case "phone":
            fieldA = a.phone || "";
            fieldB = b.phone || "";
            break;
          case "company":
            fieldA = a.company || "";
            fieldB = b.company || "";
            break;
          default:
            fieldA = a.full_name;
            fieldB = b.full_name;
        }
        
        if (typeof fieldA === "string") {
          fieldA = fieldA.toLowerCase();
          fieldB = (fieldB as string).toLowerCase();
        }
        if (fieldA < fieldB) return sortOrder === "asc" ? -1 : 1;
        if (fieldA > fieldB) return sortOrder === "asc" ? 1 : -1;
        return 0;
      });
  }, [contacts, searchQuery, stageFilter, sortField, sortOrder, activeOnly]);

  // Pagination
  const totalItems = filteredSortedContacts.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const paginatedContacts = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredSortedContacts.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredSortedContacts, currentPage, itemsPerPage]);

  // Selection
  const isAllSelected = useMemo(() => {
    if (paginatedContacts.length === 0) return false;
    return paginatedContacts.every((c) => selectedIds.has(c.id));
  }, [paginatedContacts, selectedIds]);

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allIds = paginatedContacts.map((c) => c.id);
      setSelectedIds(new Set(allIds));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    const next = new Set(selectedIds);
    if (checked) {
      next.add(id);
    } else {
      next.delete(id);
    }
    setSelectedIds(next);
  };

  // Filter handlers
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleStageFilterChange = (value: string) => {
    setStageFilter(value);
    setCurrentPage(1);
  };

  const handleActiveToggle = (checked: boolean) => {
    setActiveOnly(checked);
    setCurrentPage(1);
  };

  // Pagination handlers
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleItemsPerPageChange = (items: number) => {
    setItemsPerPage(items);
    setCurrentPage(1);
  };

  // Add modal
  const handleAddClick = () => {
    setCurrentContact(null);
    setFormFirstName("");
    setFormLastName("");
    setFormEmail("");
    setFormPhone("");
    setFormMobile("");
    setFormCompany("");
    setFormJobTitle("");
    setFormWebsite("");
    setFormSource("");
    setFormLinkedinUrl("");
    setFormAddress("");
    setFormNotes("");
    setFormActive(true);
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

  // Edit modal
  const handleEditClick = (contact: UIContact) => {
    setCurrentContact(contact);
    setFormFirstName(contact.first_name);
    setFormLastName(contact.last_name);
    setFormEmail(contact.email || "");
    setFormPhone(contact.phone || "");
    setFormMobile(contact.mobile || "");
    setFormCompany(contact.company || "");
    setFormJobTitle(contact.job_title || "");
    setFormWebsite(contact.website || "");
    setFormSource(contact.source || "");
    setFormLinkedinUrl(contact.linkedin_url || "");
    setFormAddress(contact.address || "");
    setFormNotes(contact.notes || "");
    setFormActive(contact.is_active);
    setIsFormOpen(true);
  };

  // Save contact
  const handleSaveContact = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formFirstName.trim() || !formLastName.trim()) {
      toast.error("First name and last name are required");
      return;
    }

    try {
      const payload = {
        first_name: formFirstName.trim(),
        last_name: formLastName.trim(),
        email: formEmail.trim() || undefined,
        phone: formPhone.trim() ? `${phoneConfig.dialCode}${formPhone.trim()}` : undefined,
        mobile: formMobile.trim() ? `${mobileConfig.dialCode}${formMobile.trim()}` : undefined,
        company: formCompany.trim() || undefined,
        job_title: formJobTitle.trim() || undefined,
        website: formWebsite.trim() || undefined,
        source: formSource.trim() || undefined,
        linkedin_url: formLinkedinUrl.trim() || undefined,
        address: formAddress.trim() || undefined,
        notes: formNotes.trim() || undefined,
        is_active: formActive,
      };

      if (currentContact) {
        await updateContact.mutateAsync({
          id: currentContact.id,
          payload,
        });
        toast.success(`Contact "${formFirstName} ${formLastName}" updated successfully`);
      } else {
        await createContact.mutateAsync(payload);
        toast.success(`Contact "${formFirstName} ${formLastName}" created successfully`);
      }

      setIsFormOpen(false);
    } catch (error) {
      toast.error(currentContact ? "Failed to update contact" : "Failed to create contact");
      console.error(error);
    }
  };

  // Delete handlers
  const handleDeleteClick = (contact: UIContact) => {
    setDeleteContact(contact);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (deleteContact) {
      try {
        await deleteContactMutation.mutateAsync(deleteContact.id);
        setSelectedIds((prev) => {
          const next = new Set(prev);
          next.delete(deleteContact.id);
          return next;
        });
        toast.success(`Contact "${deleteContact.full_name}" deleted successfully`);
      } catch (error) {
        toast.error("Failed to delete contact");
        console.error(error);
      }
    }
    setIsDeleteOpen(false);
    setDeleteContact(null);
  };

  // Call handler
  const handleCallContact = (contact: UIContact) => {
    const phoneNumber = contact.phone || contact.mobile || "";
    toast(`Calling ${contact.full_name} at ${phoneNumber}...`, {
      description: "Connecting line via VoIP",
      icon: <Phone className="h-4 w-4 text-blue-500" />,
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <ContactHeaderPresenter onAddClick={handleAddClick} />

      <ContactSearchPresenter
        value={searchQuery}
        onChange={handleSearchChange}
      />

      <ContactTablePresenter
        contacts={paginatedContacts}
        selectedIds={selectedIds}
        isAllSelected={isAllSelected}
        isLoading={contactsQuery.isLoading}
        onSelectAll={handleSelectAll}
        onSelectRow={handleSelectRow}
        onEdit={handleEditClick}
        onDelete={handleDeleteClick}
        onCall={handleCallContact}
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        itemsPerPage={itemsPerPage}
        onPageChange={handlePageChange}
        onItemsPerPageChange={handleItemsPerPageChange}
      />

      <ContactFormDialogPresenter
        isOpen={isFormOpen}
        onOpenChange={setIsFormOpen}
        contact={currentContact}
        formFirstName={formFirstName}
        formLastName={formLastName}
        formEmail={formEmail}
        formPhone={formPhone}
        formMobile={formMobile}
        formCompany={formCompany}
        formJobTitle={formJobTitle}
        formWebsite={formWebsite}
        formSource={formSource}
        formLinkedinUrl={formLinkedinUrl}
        formAddress={formAddress}
        formNotes={formNotes}
        formActive={formActive}
        phoneConfig={phoneConfig}
        mobileConfig={mobileConfig}
        countryCodeOptions={COUNTRY_CODES}
        onFormFirstNameChange={setFormFirstName}
        onFormLastNameChange={setFormLastName}
        onFormEmailChange={setFormEmail}
        onFormPhoneChange={setFormPhone}
        onFormMobileChange={setFormMobile}
        onFormCompanyChange={setFormCompany}
        onFormJobTitleChange={setFormJobTitle}
        onFormWebsiteChange={setFormWebsite}
        onFormSourceChange={setFormSource}
        onFormLinkedinUrlChange={setFormLinkedinUrl}
        onFormAddressChange={setFormAddress}
        onFormNotesChange={setFormNotes}
        onFormActiveChange={setFormActive}
        onPhoneConfigChange={setPhoneConfig}
        onMobileConfigChange={setMobileConfig}
        onSubmit={handleSaveContact}
        isSubmitting={createContact.isPending || updateContact.isPending}
      />

      <ContactDeleteDialogPresenter
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
