"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { Phone } from "lucide-react";
import { ContactHeaderPresenter } from "../presenters/contact-header.presenter";
import { ContactSearchPresenter } from "../presenters/contact-search.presenter";
import { ContactTablePresenter } from "../presenters/contact-table.presenter";
import { ContactFormDialogPresenter } from "../presenters/contact-form-dialog.presenter";
import { ContactDeleteDialogPresenter } from "../presenters/contact-delete-dialog.presenter";
import {
  useContacts,
  useCreateContact,
  useUpdateContact,
  useDeleteContact,
  type ListContactsParams,
} from "@/hooks/use-contact";
import { useOrgStore } from "@/stores/org-store";
import { COUNTRY_CODES } from "@/config/constants";
import { usePhoneInput } from "@/hooks/use-phone-input";
import type { UIContact } from "@/types/contact";

export function ContactListContainer() {
  const activeOrg = useOrgStore((state) => state.activeOrg);
  const orgId     = activeOrg?.id || "";

  // ── Server-side filter state ──────────────────────────────────────────────
  const [searchQuery,  setSearchQuery]  = useState("");
  const [sortField,    setSortField]    = useState("created_at");
  const [sortOrder,    setSortOrder]    = useState<"asc" | "desc">("desc");
  const [activeOnly,   setActiveOnly]   = useState(false);
  const [currentPage,  setCurrentPage]  = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);

  // Build API params — all filtering is server-side
  const apiParams = useMemo<ListContactsParams>(() => {
    const params: ListContactsParams = {
      page:  currentPage,
      limit: itemsPerPage,
    };
    if (searchQuery.trim())  params.search     = searchQuery.trim();
    if (activeOnly)          params.is_active  = true;
    if (sortField)           params.sort_by    = sortField;
    if (sortOrder)           params.sort_order = sortOrder;
    return params;
  }, [currentPage, itemsPerPage, searchQuery, activeOnly, sortField, sortOrder]);

  // ── API hooks ─────────────────────────────────────────────────────────────
  const contactsQuery        = useContacts(orgId, apiParams);
  const contacts             = contactsQuery.data?.contacts || [];
  const pagination           = contactsQuery.data?.pagination;
  const createContact        = useCreateContact(orgId);
  const deleteContactMutation = useDeleteContact(orgId);

  // Update contact — id known only at edit time, so use a ref approach
  const [editingId, setEditingId] = useState<string | null>(null);
  const updateContact = useUpdateContact(orgId, editingId ?? "");

const totalItems = pagination?.total       || 0;
const totalPages = pagination?.total_pages || 1;

  // ── Selection ─────────────────────────────────────────────────────────────
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const isAllSelected = useMemo(
    () => contacts.length > 0 && contacts.every((c) => selectedIds.has(c.id)),
    [contacts, selectedIds]
  );

  const handleSelectAll = (checked: boolean) => {
    setSelectedIds(checked ? new Set(contacts.map((c) => c.id)) : new Set());
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      checked ? next.add(id) : next.delete(id);
      return next;
    });
  };

  // ── Filter / sort handlers ─────────────────────────────────────────────
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleActiveToggle = (checked: boolean) => {
    setActiveOnly(checked);
    setCurrentPage(1);
  };

  const handleSortChange = (field: string) => {
    if (field === sortField) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
    setCurrentPage(1);
  };

  // ── Pagination handlers ────────────────────────────────────────────────
  const handlePageChange = (page: number) => setCurrentPage(page);

  const handleItemsPerPageChange = (items: number) => {
    setItemsPerPage(items);
    setCurrentPage(1);
  };

  // ── Form state ────────────────────────────────────────────────────────────
  const [isFormOpen,      setIsFormOpen]      = useState(false);
  const [currentContact,  setCurrentContact]  = useState<UIContact | null>(null);

  const [formFirstName,    setFormFirstName]    = useState("");
  const [formLastName,     setFormLastName]     = useState("");
  const [formEmail,        setFormEmail]        = useState("");
  const [formCompany,      setFormCompany]      = useState("");
  const [formJobTitle,     setFormJobTitle]     = useState("");
  const [formWebsite,      setFormWebsite]      = useState("");
  const [formSource,       setFormSource]       = useState("");
  const [formLinkedinUrl,  setFormLinkedinUrl]  = useState("");
  const [formAddress,      setFormAddress]      = useState("");
  const [formNotes,        setFormNotes]        = useState("");
  const [formActive,       setFormActive]       = useState(true);

  const phoneInput  = usePhoneInput("IN");
  const mobileInput = usePhoneInput("IN");

  const handleAddClick = () => {
    setCurrentContact(null);
    setEditingId(null);
    setFormFirstName(""); setFormLastName(""); setFormEmail("");
    setFormCompany(""); setFormJobTitle(""); setFormWebsite("");
    setFormSource(""); setFormLinkedinUrl(""); setFormAddress("");
    setFormNotes(""); setFormActive(true);
    phoneInput.reset("IN");
    mobileInput.reset("IN");
    setIsFormOpen(true);
  };

  const handleEditClick = (contact: UIContact) => {
    setCurrentContact(contact);
    setEditingId(contact.id);
    setFormFirstName(contact.first_name || "");
    setFormLastName(contact.last_name || "");
    setFormEmail(contact.email || "");
    phoneInput.loadFromFullNumber(contact.phone);
    mobileInput.loadFromFullNumber(contact.mobile);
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

  const handleSaveContact = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formFirstName.trim() || !formLastName.trim()) {
      toast.error("First name and last name are required");
      return;
    }

    const payload = {
      first_name:   formFirstName.trim(),
      last_name:    formLastName.trim(),
      email:        formEmail.trim()        || undefined,
      phone:        phoneInput.getFormattedPhone(),
      mobile:       mobileInput.getFormattedPhone(),
      company:      formCompany.trim()      || undefined,
      job_title:    formJobTitle.trim()     || undefined,
      website:      formWebsite.trim()      || undefined,
      source:       formSource.trim()       || undefined,
      linkedin_url: formLinkedinUrl.trim()  || undefined,
      address:      formAddress.trim()      || undefined,
      notes:        formNotes.trim()        || undefined,
      is_active:    formActive,
    };

    try {
      if (currentContact) {
        await updateContact.mutateAsync(payload);
      } else {
        await createContact.mutateAsync(payload);
      }
      setIsFormOpen(false);
    } catch {
      // Errors handled by hooks
    }
  };

  // ── Delete handlers ───────────────────────────────────────────────────────
  const [isDeleteOpen,  setIsDeleteOpen]  = useState(false);
  const [deleteContact, setDeleteContact] = useState<UIContact | null>(null);

  const handleDeleteClick = (contact: UIContact) => {
    setDeleteContact(contact);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteContact) return;
    try {
      await deleteContactMutation.mutateAsync(deleteContact.id);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(deleteContact.id);
        return next;
      });
    } catch {
      // Error handled by hook
    }
    setIsDeleteOpen(false);
    setDeleteContact(null);
  };

  // ── Misc handlers ─────────────────────────────────────────────────────────
  const handleCallContact = (contact: UIContact) => {
    const phoneNumber = contact.phone || contact.mobile || "";
    toast(`Calling ${contact.full_name} at ${phoneNumber}...`, {
      description: "Connecting line via VoIP",
      icon: <Phone className="h-4 w-4 text-blue-500" />,
    });
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col gap-6">
      <ContactHeaderPresenter onAddClick={handleAddClick} />

      <ContactSearchPresenter
        value={searchQuery}
        onChange={handleSearchChange}
      />

      <ContactTablePresenter
        contacts={contacts}
        selectedIds={selectedIds}
        isAllSelected={isAllSelected}
        isLoading={contactsQuery.isLoading || contactsQuery.isFetching}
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
        formPhone={phoneInput.phone}
        formMobile={mobileInput.phone}
        formCompany={formCompany}
        formJobTitle={formJobTitle}
        formWebsite={formWebsite}
        formSource={formSource}
        formLinkedinUrl={formLinkedinUrl}
        formAddress={formAddress}
        formNotes={formNotes}
        formActive={formActive}
        phoneConfig={phoneInput.phoneConfig}
        mobileConfig={mobileInput.phoneConfig}
        countryCodeOptions={COUNTRY_CODES}
        onFormFirstNameChange={setFormFirstName}
        onFormLastNameChange={setFormLastName}
        onFormEmailChange={setFormEmail}
        onFormPhoneChange={phoneInput.setPhone}
        onFormMobileChange={mobileInput.setPhone}
        onFormCompanyChange={setFormCompany}
        onFormJobTitleChange={setFormJobTitle}
        onFormWebsiteChange={setFormWebsite}
        onFormSourceChange={setFormSource}
        onFormLinkedinUrlChange={setFormLinkedinUrl}
        onFormAddressChange={setFormAddress}
        onFormNotesChange={setFormNotes}
        onFormActiveChange={setFormActive}
        onPhoneConfigChange={phoneInput.setPhoneConfig}
        onMobileConfigChange={mobileInput.setPhoneConfig}
        onSubmit={handleSaveContact}
        isSubmitting={createContact.isPending || updateContact.isPending}
      />

      <ContactDeleteDialogPresenter
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onConfirm={handleConfirmDelete}
        isDeleting={deleteContactMutation.isPending}
      />
    </div>
  );
}
