"use client";

import React, { useState, useMemo } from "react";
import { toast } from "sonner";
import {
  Search,
  Plus,
  Phone,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  User,
  Mail,
  SlidersHorizontal,
} from "lucide-react";

// UI Imports
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

// Contact interface
interface Contact {
  id: string;
  name: string;
  countryCode: string;
  phone: string;
  email: string;
  stage: "Lead" | "Customer" | "Prospect" | "Deal";
  leads: number;
  deals: number;
  active: boolean;
  createdAt: string;
}

// Initial Mock Data matching the image and expanding for pagination
const INITIAL_CONTACTS: Contact[] = [
  { id: "1", name: "ali imran", countryCode: "ES", phone: "+34638663074", email: "shahaliimran72@gmail.com", stage: "Lead", leads: 1, deals: 0, active: true, createdAt: "2026-05-01T10:00:00Z" },
  { id: "2", name: "Champaran Restaurent", countryCode: "IN", phone: "+919470775133", email: "champaranresto@gmail.com", stage: "Lead", leads: 1, deals: 0, active: true, createdAt: "2026-05-02T11:00:00Z" },
  { id: "3", name: "Jigar Doriwaal", countryCode: "IN", phone: "+919979619126", email: "jigar@foodchow.com", stage: "Lead", leads: 1, deals: 0, active: true, createdAt: "2026-05-03T12:00:00Z" },
  { id: "4", name: "manish kashyap", countryCode: "IN", phone: "+919817939006", email: "tnuishrajput@gmail.com", stage: "Lead", leads: 1, deals: 0, active: true, createdAt: "2026-05-04T13:00:00Z" },
  { id: "5", name: "Vipin Kumar", countryCode: "IN", phone: "+919034447275", email: "kumarvipin1412@gmail.com", stage: "Lead", leads: 1, deals: 0, active: true, createdAt: "2026-05-05T14:00:00Z" },
  { id: "6", name: "Ritu JAIN", countryCode: "IN", phone: "+919915162375", email: "jtanisha1999@gmail.com", stage: "Lead", leads: 1, deals: 0, active: true, createdAt: "2026-05-06T15:00:00Z" },
  { id: "7", name: "Chhotu Mishra", countryCode: "IN", phone: "+918928699229", email: "chhotukumarmishra93017@gmail.com", stage: "Lead", leads: 1, deals: 0, active: true, createdAt: "2026-05-07T16:00:00Z" },
  { id: "8", name: "Abdul Mazhar", countryCode: "PK", phone: "+923012506525", email: "abdwaheed879@gmail.com", stage: "Lead", leads: 1, deals: 0, active: true, createdAt: "2026-05-08T17:00:00Z" },
  { id: "9", name: "Raysie may sibayan", countryCode: "PH", phone: "+639549724888", email: "raysiemays@gmail.com", stage: "Lead", leads: 1, deals: 0, active: true, createdAt: "2026-05-09T18:00:00Z" },
  { id: "10", name: "Naveen Kumar", countryCode: "IN", phone: "+917050507472", email: "nk8085579@gmail.com", stage: "Lead", leads: 1, deals: 0, active: true, createdAt: "2026-05-10T19:00:00Z" },
  { id: "11", name: "Mirza Altaf", countryCode: "IN", phone: "+919618215475", email: "nidaenterprises01@gmail.com", stage: "Lead", leads: 1, deals: 0, active: true, createdAt: "2026-05-11T20:00:00Z" },
  { id: "12", name: "resham Hamal", countryCode: "IN", phone: "+919220286395", email: "reshamhamalji@gmail.com", stage: "Lead", leads: 1, deals: 0, active: true, createdAt: "2026-05-12T21:00:00Z" },
  { id: "13", name: "FAYJUL KHANDAKARR", countryCode: "SA", phone: "+96652944085", email: "fayjulkhandakar813@gmail.com", stage: "Lead", leads: 1, deals: 0, active: true, createdAt: "2026-05-13T22:00:00Z" },
  { id: "14", name: "Bharat Sharma", countryCode: "IN", phone: "+919599115024", email: "itallianbox9@gmail.com", stage: "Lead", leads: 1, deals: 0, active: true, createdAt: "2026-05-14T23:00:00Z" },
  { id: "15", name: "shiv patel", countryCode: "ES", phone: "+34697354373", email: "kixafew428@okcpress.com", stage: "Lead", leads: 1, deals: 0, active: true, createdAt: "2026-05-15T09:00:00Z" },
  { id: "16", name: "CHEF GIFTOSES", countryCode: "NG", phone: "+249024645912", email: "chowchill.001@gmail.com", stage: "Lead", leads: 1, deals: 0, active: true, createdAt: "2026-05-16T10:00:00Z" },
  { id: "17", name: "Teguh Nasriyah", countryCode: "ID", phone: "+6289668402169", email: "twijanarko1972@gmail.com", stage: "Lead", leads: 1, deals: 0, active: true, createdAt: "2026-05-17T11:00:00Z" },
  { id: "18", name: "Faye Cabahug", countryCode: "PH", phone: "+639154075882", email: "sumalbagwjs@gmail.com", stage: "Lead", leads: 1, deals: 0, active: true, createdAt: "2026-05-18T12:00:00Z" },
  { id: "19", name: "nileshwari chaudhari", countryCode: "MY", phone: "+6097272542", email: "wxjmn38291@minitts.net", stage: "Lead", leads: 1, deals: 0, active: true, createdAt: "2026-05-19T13:00:00Z" },
  { id: "20", name: "esi solution", countryCode: "AF", phone: "1151758290", email: "esisolution18@gmail.com", stage: "Lead", leads: 1, deals: 0, active: true, createdAt: "2026-05-20T14:00:00Z" },
  // Extra data for multi-page demonstration & filter testing
  { id: "21", name: "Sarah Jenkins", countryCode: "US", phone: "+12025550192", email: "sarah.j@outlook.com", stage: "Customer", leads: 2, deals: 3, active: true, createdAt: "2026-05-21T09:00:00Z" },
  { id: "22", name: "Michael Chang", countryCode: "CA", phone: "+14165550148", email: "mchang@techsolutions.ca", stage: "Customer", leads: 0, deals: 1, active: true, createdAt: "2026-05-22T10:00:00Z" },
  { id: "23", name: "Elena Rostova", countryCode: "RU", phone: "+79035552345", email: "erostova@yandex.ru", stage: "Prospect", leads: 3, deals: 0, active: false, createdAt: "2026-05-23T11:00:00Z" },
  { id: "24", name: "David Beck", countryCode: "UK", phone: "+447911123456", email: "d.beck@financecorp.co.uk", stage: "Deal", leads: 1, deals: 1, active: false, createdAt: "2026-05-24T12:00:00Z" },
  { id: "25", name: "John Doe", countryCode: "US", phone: "+15551234567", email: "john.doe@gmail.com", stage: "Prospect", leads: 0, deals: 0, active: true, createdAt: "2026-05-25T13:00:00Z" },
  { id: "26", name: "Jane Smith", countryCode: "US", phone: "+15557654321", email: "jane.smith@gmail.com", stage: "Customer", leads: 4, deals: 2, active: true, createdAt: "2026-05-26T08:00:00Z" },
  { id: "27", name: "Carlos Santana", countryCode: "MX", phone: "+525551234567", email: "carlos@santana.mx", stage: "Deal", leads: 2, deals: 5, active: true, createdAt: "2026-05-26T09:00:00Z" },
  { id: "28", name: "Aiko Tanaka", countryCode: "JP", phone: "+8135550198", email: "aiko.t@docomo.ne.jp", stage: "Lead", leads: 1, deals: 0, active: false, createdAt: "2026-05-26T10:00:00Z" },
];

export default function ContactsPage() {
  // Contacts State
  const [contacts, setContacts] = useState<Contact[]>(INITIAL_CONTACTS);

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
  const [rowsPerPage, setRowsPerPage] = useState(20);

  // Modal Dialogs States
  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [currentContact, setCurrentContact] = useState<Contact | null>(null);

  // Form Field States
  const [formName, setFormName] = useState("");
  const [formCountryCode, setFormCountryCode] = useState("US");
  const [formPhone, setFormPhone] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formStage, setFormStage] = useState<"Lead" | "Customer" | "Prospect" | "Deal">("Lead");
  const [formLeads, setFormLeads] = useState(1);
  const [formDeals, setFormDeals] = useState(0);
  const [formActive, setFormActive] = useState(true);

  // Delete dialog State
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteContactId, setDeleteContactId] = useState<string | null>(null);

  // Filtered and Sorted contacts calculation
  const filteredSortedContacts = useMemo(() => {
    return contacts
      .filter((contact) => {
        // Search filter: matches name, email, or phone
        const matchesSearch =
          contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          contact.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
          contact.phone.includes(searchQuery);

        // Stage filter
        const matchesStage = stageFilter === "all" || contact.stage.toLowerCase() === stageFilter.toLowerCase();

        // Active filter
        const matchesActive = !activeOnly || contact.active;

        return matchesSearch && matchesStage && matchesActive;
      })
      .sort((a, b) => {
        let fieldA: any = a[sortField as keyof Contact];
        let fieldB: any = b[sortField as keyof Contact];

        if (typeof fieldA === "string") {
          fieldA = fieldA.toLowerCase();
          fieldB = fieldB.toLowerCase();
        }

        if (fieldA < fieldB) return sortOrder === "asc" ? -1 : 1;
        if (fieldA > fieldB) return sortOrder === "asc" ? 1 : -1;
        return 0;
      });
  }, [contacts, searchQuery, stageFilter, sortField, sortOrder, activeOnly]);

  // Paginated contacts slice
  const totalRows = filteredSortedContacts.length;
  const totalPages = Math.ceil(totalRows / rowsPerPage) || 1;
  const paginatedContacts = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    return filteredSortedContacts.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredSortedContacts, currentPage, rowsPerPage]);

  // Handle page resets on filter/rows per page change
  const handleRowsPerPageChange = (val: string) => {
    setRowsPerPage(Number(val));
    setCurrentPage(1);
  };

  const handleStageFilterChange = (val: string) => {
    setStageFilter(val);
    setCurrentPage(1);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handleActiveToggle = (checked: boolean) => {
    setActiveOnly(checked);
    setCurrentPage(1);
  };

  // Checkbox functions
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

  const isAllSelected = useMemo(() => {
    if (paginatedContacts.length === 0) return false;
    return paginatedContacts.every((c) => selectedIds.has(c.id));
  }, [paginatedContacts, selectedIds]);

  // Open Form modal for Add Contact
  const openAddModal = () => {
    setCurrentContact(null);
    setFormName("");
    setFormCountryCode("US");
    setFormPhone("");
    setFormEmail("");
    setFormStage("Lead");
    setFormLeads(1);
    setFormDeals(0);
    setFormActive(true);
    setIsAddEditOpen(true);
  };

  // Open Form modal for Edit Contact
  const openEditModal = (contact: Contact) => {
    setCurrentContact(contact);
    setFormName(contact.name);
    setFormCountryCode(contact.countryCode);
    setFormPhone(contact.phone);
    setFormEmail(contact.email);
    setFormStage(contact.stage);
    setFormLeads(contact.leads);
    setFormDeals(contact.deals);
    setFormActive(contact.active);
    setIsAddEditOpen(true);
  };

  // Save Add/Edit Contact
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
      // Edit mode
      setContacts((prev) =>
        prev.map((c) =>
          c.id === currentContact.id
            ? {
                ...c,
                name: formName,
                countryCode: formCountryCode,
                phone: formPhone.startsWith("+") ? formPhone : `+${formPhone}`,
                email: formEmail,
                stage: formStage,
                leads: Number(formLeads),
                deals: Number(formDeals),
                active: formActive,
              }
            : c
        )
      );
      toast.success(`Contact "${formName}" updated successfully`);
    } else {
      // Add mode
      const newContact: Contact = {
        id: Math.random().toString(36).substr(2, 9),
        name: formName,
        countryCode: formCountryCode,
        phone: formPhone.startsWith("+") ? formPhone : `+${formPhone}`,
        email: formEmail,
        stage: formStage,
        leads: Number(formLeads),
        deals: Number(formDeals),
        active: formActive,
        createdAt: new Date().toISOString(),
      };
      setContacts((prev) => [newContact, ...prev]);
      toast.success(`Contact "${formName}" created successfully`);
    }

    setIsAddEditOpen(false);
  };

  // Delete Contact trigger
  const triggerDelete = (id: string) => {
    setDeleteContactId(id);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = () => {
    if (deleteContactId) {
      const contactToDelete = contacts.find((c) => c.id === deleteContactId);
      setContacts((prev) => prev.filter((c) => c.id !== deleteContactId));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(deleteContactId);
        return next;
      });
      toast.success(`Contact "${contactToDelete?.name}" deleted successfully`);
    }
    setIsDeleteOpen(false);
    setDeleteContactId(null);
  };

  // Call simulation
  const handleCallContact = (contact: Contact) => {
    toast(`Calling ${contact.name} at ${contact.countryCode} ${contact.phone}...`, {
      description: "Connecting line via VoIP",
      icon: <Phone className="h-4 w-4 text-blue-500" />,
    });
  };

  // Styles helpers
  const getStageBadgeClass = (stage: Contact["stage"]) => {
    switch (stage) {
      case "Lead":
        return "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-50/80";
      case "Customer":
        return "bg-green-50 text-green-700 border-green-200 hover:bg-green-50/80";
      case "Prospect":
        return "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-50/80";
      case "Deal":
        return "bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-50/80";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Contacts</h1>
          <p className="text-gray-500 mt-1">Contact-first CRM directory for leads and deals.</p>
        </div>
        <Button
          onClick={openAddModal}
          className="bg-black hover:bg-zinc-800 text-white rounded-lg px-4 h-9 shadow-sm cursor-pointer"
        >
          <Plus className="h-4 w-4 mr-1" /> New Contact
        </Button>
      </div>

      {/* Filters section */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-xs flex flex-col gap-4">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* SEARCH block */}
          <div className="lg:col-span-2 flex flex-col gap-2">
            <span className="text-[10px] font-bold text-gray-400 tracking-wider">SEARCH</span>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Search by name, email, or phone"
                className="pl-9 h-9 border-gray-200  rounded-lg focus-visible:bg-white transition-all text-sm"
              />
            </div>
          </div>

          {/* STAGE block */}
          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-bold text-gray-400 tracking-wider">STAGE</span>
            <Select value={stageFilter} onValueChange={handleStageFilterChange}>
              <SelectTrigger className="w-full border-gray-200 !h-9 rounded-lg text-sm text-gray-700">
                <SelectValue placeholder="Select Stage" />
              </SelectTrigger>
              <SelectContent className="bg-white border border-gray-200">
                <SelectItem value="all">All Stages</SelectItem>
                <SelectItem value="lead">Lead</SelectItem>
                <SelectItem value="customer">Customer</SelectItem>
                <SelectItem value="prospect">Prospect</SelectItem>
                <SelectItem value="deal">Deal</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* SORT block */}
          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-bold text-gray-400 tracking-wider">SORT</span>
            <div className="flex gap-2">
              <Select value={sortField} onValueChange={setSortField}>
                <SelectTrigger className="flex-1 border-gray-200 !h-9 rounded-lg text-sm text-gray-700">
                  <SelectValue placeholder="Sort Field" />
                </SelectTrigger>
                <SelectContent className="bg-white border border-gray-200">
                  <SelectItem value="createdAt">Created</SelectItem>
                  <SelectItem value="name">Name</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="phone">Phone</SelectItem>
                  <SelectItem value="leads">Leads</SelectItem>
                  <SelectItem value="deals">Deals</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sortOrder} onValueChange={setSortOrder}>
                <SelectTrigger className="w-[85px] border-gray-200 !h-9 rounded-lg text-sm text-gray-700">
                  <SelectValue placeholder="Sort Order" />
                </SelectTrigger>
                <SelectContent className="bg-white border border-gray-200 min-w-[85px]" position="popper">
                  <SelectItem value="asc">Asc</SelectItem>
                  <SelectItem value="desc">Desc</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Active Toggle block */}
        <div className="flex items-center gap-3 pt-1">
          <Switch
            id="active-toggle"
            checked={activeOnly}
            onCheckedChange={handleActiveToggle}
            size="sm"
            className="cursor-pointer"
          />
          <label htmlFor="active-toggle" className="text-sm font-medium text-gray-600 cursor-pointer">
            Active
          </label>
        </div>
      </div>

      {/* Table section */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-xs overflow-hidden">
        <Table>
          <TableHeader className="bg-gray-50/70 border-b border-gray-200">
            <TableRow>
              <TableHead className="w-[50px] pl-4 text-center">
                <Checkbox
                  checked={isAllSelected}
                  onCheckedChange={handleSelectAll}
                  aria-label="Select all"
                  className="cursor-pointer"
                />
              </TableHead>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wider py-3.5">Name</TableHead>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Phone</TableHead>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Email</TableHead>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Stage</TableHead>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wider text-center">Leads</TableHead>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wider text-center">Deals</TableHead>
              <TableHead className="text-xs font-semibold text-gray-500 uppercase tracking-wider text-right pr-4">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedContacts.length > 0 ? (
              paginatedContacts.map((contact) => (
                <TableRow
                  key={contact.id}
                  className="hover:bg-gray-50/50 border-b border-gray-100 last:border-b-0 transition-colors"
                >
                  <TableCell className="pl-4 text-center">
                    <Checkbox
                      checked={selectedIds.has(contact.id)}
                      onCheckedChange={(checked) => handleSelectRow(contact.id, !!checked)}
                      aria-label={`Select ${contact.name}`}
                      className="cursor-pointer"
                    />
                  </TableCell>
                  <TableCell className="py-3 font-medium">
                    <button
                      onClick={() => openEditModal(contact)}
                      className="text-blue-600 font-semibold hover:underline text-left cursor-pointer transition-all duration-150"
                    >
                      {contact.name}
                    </button>
                  </TableCell>
                  <TableCell className="text-gray-600 font-medium">
                    <span className="text-gray-400 font-semibold text-xs mr-2">{contact.countryCode}</span>
                    {contact.phone}
                  </TableCell>
                  <TableCell className="text-gray-600">{contact.email}</TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`h-5 font-semibold text-[11px] px-2.5 rounded-full border ${getStageBadgeClass(
                        contact.stage
                      )}`}
                    >
                      {contact.stage}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center font-medium text-gray-700">{contact.leads}</TableCell>
                  <TableCell className="text-center font-medium text-gray-700">{contact.deals}</TableCell>
                  <TableCell className="text-right pr-4 space-x-1.5">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handleCallContact(contact)}
                      title={`Call ${contact.name}`}
                      className="text-blue-600 hover:text-blue-700 hover:bg-blue-50/80 rounded-md cursor-pointer"
                    >
                      <Phone className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => openEditModal(contact)}
                      title={`Edit ${contact.name}`}
                      className="text-gray-600 hover:text-gray-700 hover:bg-gray-100 rounded-md cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => triggerDelete(contact.id)}
                      title={`Delete ${contact.name}`}
                      className="text-red-500 hover:text-red-600 hover:bg-red-50 rounded-md cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-10 text-gray-400">
                  <SlidersHorizontal className="mx-auto h-8 w-8 text-gray-300 mb-2" />
                  No contacts found matching criteria.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        {/* Footer / Pagination controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between border-t border-gray-100 px-6 py-4 bg-white gap-4">
          <div className="flex items-center gap-4 text-sm text-gray-500 font-medium">
            <span>
              Showing {totalRows > 0 ? (currentPage - 1) * rowsPerPage + 1 : 0}-
              {Math.min(currentPage * rowsPerPage, totalRows)} of {totalRows}
            </span>
            <div className="flex items-center gap-2">
              <span>Rows:</span>
              <Select
                value={String(rowsPerPage)}
                onValueChange={handleRowsPerPageChange}
              >
                <SelectTrigger className="w-20 bg-gray-50/50 border-gray-200 h-8 rounded-md text-xs font-semibold px-2 py-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white border border-gray-200 min-w-20" position="popper">
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Pagination className="mx-0 w-auto">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  text=""
                  onClick={(e) => {
                    e.preventDefault();
                    if (currentPage > 1) setCurrentPage(currentPage - 1);
                  }}
                  className={currentPage === 1 ? "pointer-events-none opacity-40" : "cursor-pointer"}
                />
              </PaginationItem>

              {Array.from({ length: totalPages }).map((_, index) => {
                const pageNum = index + 1;
                const isCurrent = currentPage === pageNum;

                if (
                  totalPages > 6 &&
                  pageNum !== 1 &&
                  pageNum !== totalPages &&
                  Math.abs(currentPage - pageNum) > 1
                ) {
                  if (pageNum === 2 && currentPage > 3) {
                    return (
                      <PaginationItem key="ellipsis-start">
                        <PaginationEllipsis />
                      </PaginationItem>
                    );
                  }
                  if (pageNum === totalPages - 1 && currentPage < totalPages - 2) {
                    return (
                      <PaginationItem key="ellipsis-end">
                        <PaginationEllipsis />
                      </PaginationItem>
                    );
                  }
                  return null;
                }

                return (
                  <PaginationItem key={pageNum}>
                    <PaginationLink
                      href="#"
                      isActive={isCurrent}
                      onClick={(e) => {
                        e.preventDefault();
                        setCurrentPage(pageNum);
                      }}
                      className={isCurrent ? "bg-black text-white hover:bg-black/90 hover:text-white" : "cursor-pointer"}
                      size="icon-sm"
                    >
                      {pageNum}
                    </PaginationLink>
                  </PaginationItem>
                );
              })}

              <PaginationItem>
                <PaginationNext
                  href="#"
                  text=""
                  onClick={(e) => {
                    e.preventDefault();
                    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
                  }}
                  className={currentPage === totalPages ? "pointer-events-none opacity-40" : "cursor-pointer"}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </div>

      {/* Add / Edit Contact Modal Dialog */}
      <Dialog open={isAddEditOpen} onOpenChange={setIsAddEditOpen}>
        <DialogContent className="bg-white border border-gray-200 p-6 rounded-2xl sm:max-w-xl w-full shadow-lg">
          <DialogHeader className="mb-4">
            <DialogTitle className="text-xl font-bold text-gray-900">
              {currentContact ? "Edit Contact" : "New Contact"}
            </DialogTitle>
            <DialogDescription className="text-gray-500 text-sm">
              {currentContact
                ? "Modify the contact information below. Click save to store updates."
                : "Fill out the contact details to add a new contact to your directory."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveContact} className="flex flex-col gap-4">
            {/* Name Field */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  onFocus={(e) => {
                    const target = e.target;
                    setTimeout(() => {
                      target.setSelectionRange(target.value.length, target.value.length);
                    }, 0);
                  }}
                  placeholder="e.g. Ali Imran"
                  className="pl-9 h-9 border-gray-200 rounded-lg focus-visible:ring-1 text-sm bg-white"
                />
              </div>
            </div>

            {/* Email Field */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  required
                  type="email"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  onFocus={(e) => {
                    const target = e.target;
                    setTimeout(() => {
                      target.setSelectionRange(target.value.length, target.value.length);
                    }, 0);
                  }}
                  placeholder="e.g. ali@example.com"
                  className="pl-9 h-9 border-gray-200 rounded-lg focus-visible:ring-1 text-sm bg-white"
                />
              </div>
            </div>

            {/* Phone Country Code & Number */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Phone Number
              </label>
              <div className="flex gap-2">
                <Select value={formCountryCode} onValueChange={setFormCountryCode}>
                  <SelectTrigger className="w-[100px] border-gray-200 !h-9 rounded-lg text-sm bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-white border border-gray-200 min-w-[100px]">
                    <SelectItem value="US">US +1</SelectItem>
                    <SelectItem value="IN">IN +91</SelectItem>
                    <SelectItem value="ES">ES +34</SelectItem>
                    <SelectItem value="PK">PK +92</SelectItem>
                    <SelectItem value="PH">PH +63</SelectItem>
                    <SelectItem value="SA">SA +96</SelectItem>
                    <SelectItem value="MY">MY +60</SelectItem>
                    <SelectItem value="MX">MX +52</SelectItem>
                    <SelectItem value="CA">CA +1</SelectItem>
                    <SelectItem value="UK">UK +44</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  required
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  onFocus={(e) => {
                    const target = e.target;
                    setTimeout(() => {
                      target.setSelectionRange(target.value.length, target.value.length);
                    }, 0);
                  }}
                  placeholder="e.g. +34638663074"
                  className="flex-1 h-9 border-gray-200 rounded-lg focus-visible:ring-1 text-sm bg-white"
                />
              </div>
            </div>

            {/* Stage, Leads & Deals grid */}
            {/* <div className="grid grid-cols-3 gap-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">
                  Stage
                </label>
                <Select
                  value={formStage}
                  onValueChange={(val: any) => setFormStage(val)}
                >
                  <SelectTrigger className="w-full border-gray-200 !h-9 rounded-lg text-sm bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-white border border-gray-200">
                    <SelectItem value="Lead">Lead</SelectItem>
                    <SelectItem value="Customer">Customer</SelectItem>
                    <SelectItem value="Prospect">Prospect</SelectItem>
                    <SelectItem value="Deal">Deal</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">
                  Leads
                </label>
                <Input
                  type="number"
                  min={0}
                  value={formLeads}
                  onChange={(e) => setFormLeads(Number(e.target.value))}
                  className="border-gray-200 rounded-lg text-sm bg-white"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wide">
                  Deals
                </label>
                <Input
                  type="number"
                  min={0}
                  value={formDeals}
                  onChange={(e) => setFormDeals(Number(e.target.value))}
                  className="border-gray-200 rounded-lg text-sm bg-white"
                />
              </div>
            </div> */}

            {/* Active Status */}
            <div className="flex items-center gap-3 pt-2">
              <Switch
                id="form-active"
                checked={formActive}
                onCheckedChange={setFormActive}
                size="sm"
                className="cursor-pointer"
              />
              <label htmlFor="form-active" className="text-sm font-semibold text-gray-600 cursor-pointer">
                Active Directory Member
              </label>
            </div>

            {/* Form Footer */}
            <DialogFooter className="mt-4 gap-2 border-t pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddEditOpen(false)}
                className="rounded-lg h-9 border-gray-200 cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-black hover:bg-zinc-800 text-white rounded-lg h-9 shadow-sm cursor-pointer"
              >
                Save Contact
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal Dialog */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="bg-white border border-gray-200 p-6 rounded-2xl sm:max-w-md w-full shadow-lg">
          <DialogHeader className="mb-4">
            <DialogTitle className="text-lg font-bold text-red-600 flex items-center gap-1.5">
              <Trash2 className="h-5 w-5" /> Delete Contact
            </DialogTitle>
            <DialogDescription className="text-gray-500 text-sm mt-2">
              Are you sure you want to delete this contact? This action is permanent and cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsDeleteOpen(false)}
              className="rounded-lg h-9 border-gray-200 cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleConfirmDelete}
              className="bg-red-600 hover:bg-red-700 text-white rounded-lg h-9 shadow-sm cursor-pointer"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}