"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { Phone } from "lucide-react";
import { ContactHeaderPresenter } from "../presenters/contact-header.presenter";
import { ContactFiltersPresenter } from "../presenters/contact-filters.presenter";
import { ContactTablePresenter } from "../presenters/contact-table.presenter";
import { ContactFormDialogPresenter } from "../presenters/contact-form-dialog.presenter";
import { ContactDeleteDialogPresenter } from "../presenters/contact-delete-dialog.presenter";
import { sampleContacts } from "@/mocks/contacts";
import type { Contact } from "@/types/contact";

export function ContactListContainer() {
  // Contacts State
  const [contacts, setContacts] = useState<Contact[]>(sampleContacts);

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
  const [currentContact, setCurrentContact] = useState<Contact | null>(null);

  // Form Field States
  const [formName, setFormName] = useState("");
  const [formCountryCode, setFormCountryCode] = useState("US");
  const [formPhone, setFormPhone] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formActive, setFormActive] = useState(true);

  // Delete dialog State
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteContact, setDeleteContact] = useState<Contact | null>(null);

  // Filtered and Sorted contacts
  const filteredSortedContacts = useMemo(() => {
    return contacts
      .filter((contact) => {
        const matchesSearch =
          contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          contact.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
          contact.phone.includes(searchQuery);
        const matchesStage = stageFilter === "all" || contact.stage.toLowerCase() === stageFilter.toLowerCase();
        const matchesActive = !activeOnly || contact.active;
        return matchesSearch && matchesStage && matchesActive;
      })
      .sort((a, b) => {
        let fieldA: string | number = a[sortField as keyof Contact] as string | number;
        let fieldB: string | number = b[sortField as keyof Contact] as string | number;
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
    setFormName("");
    setFormCountryCode("US");
    setFormPhone("");
    setFormEmail("");
    setFormActive(true);
    setIsFormOpen(true);
  };

  // Edit modal
  const handleEditClick = (contact: Contact) => {
    setCurrentContact(contact);
    setFormName(contact.name);
    setFormCountryCode(contact.countryCode);
    setFormPhone(contact.phone);
    setFormEmail(contact.email);
    setFormActive(contact.active);
    setIsFormOpen(true);
  };

  // Save contact
  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formName.trim()) {
      toast.error("Name is required");
      return;
    }
    if (!formEmail.trim() || !formEmail.includes("@")) {
      toast.error("Valid email is required");
      return;
    }
    if (!formPhone.trim()) {
      toast.error("Phone number is required");
      return;
    }

    if (currentContact) {
      setContacts((prev) =>
        prev.map((c) =>
          c.id === currentContact.id
            ? {
                ...c,
                name: formName,
                countryCode: formCountryCode,
                phone: formPhone.startsWith("+") ? formPhone : `+${formPhone}`,
                email: formEmail,
                active: formActive,
              }
            : c
        )
      );
      toast.success(`Contact "${formName}" updated successfully`);
    } else {
      const newContact: Contact = {
        id: Math.random().toString(36).substr(2, 9),
        name: formName,
        countryCode: formCountryCode,
        phone: formPhone.startsWith("+") ? formPhone : `+${formPhone}`,
        email: formEmail,
        stage: "Lead",
        leads: 1,
        deals: 0,
        active: formActive,
        createdAt: new Date().toISOString(),
      };
      setContacts((prev) => [newContact, ...prev]);
      toast.success(`Contact "${formName}" created successfully`);
    }

    setIsFormOpen(false);
  };

  // Delete handlers
  const handleDeleteClick = (contact: Contact) => {
    setDeleteContact(contact);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = () => {
    if (deleteContact) {
      setContacts((prev) => prev.filter((c) => c.id !== deleteContact.id));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(deleteContact.id);
        return next;
      });
      toast.success(`Contact "${deleteContact.name}" deleted successfully`);
    }
    setIsDeleteOpen(false);
    setDeleteContact(null);
  };

  // Call handler
  const handleCallContact = (contact: Contact) => {
    toast(`Calling ${contact.name} at ${contact.countryCode} ${contact.phone}...`, {
      description: "Connecting line via VoIP",
      icon: <Phone className="h-4 w-4 text-blue-500" />,
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <ContactHeaderPresenter onAddClick={handleAddClick} />

      <ContactFiltersPresenter
        searchQuery={searchQuery}
        stageFilter={stageFilter}
        sortField={sortField}
        sortOrder={sortOrder}
        activeOnly={activeOnly}
        onSearchChange={handleSearchChange}
        onStageFilterChange={handleStageFilterChange}
        onSortFieldChange={setSortField}
        onSortOrderChange={setSortOrder}
        onActiveToggle={handleActiveToggle}
      />

      <ContactTablePresenter
        contacts={paginatedContacts}
        selectedIds={selectedIds}
        isAllSelected={isAllSelected}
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
        formName={formName}
        formCountryCode={formCountryCode}
        formPhone={formPhone}
        formEmail={formEmail}
        formActive={formActive}
        onFormNameChange={setFormName}
        onFormCountryCodeChange={setFormCountryCode}
        onFormPhoneChange={setFormPhone}
        onFormEmailChange={setFormEmail}
        onFormActiveChange={setFormActive}
        onSubmit={handleSaveContact}
      />

      <ContactDeleteDialogPresenter
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
