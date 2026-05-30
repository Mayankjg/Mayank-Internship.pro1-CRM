"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronDown, ChevronRight, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { SETTINGS_NAV_ITEMS, SETTINGS_NAV_SECTIONS } from "@/lib/navigation/settings-nav";
import { Input } from "@/components/ui/input";

interface BreadcrumbItem {
    label: string;
    href?: string;
}

const SETTINGS_BREADCRUMB_OVERRIDES: Record<string, string> = {
    products: "Products",
    categories: "Categories",
};

function toTitleCase(value: string): string {
    return value
        .replace(/[-_]+/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

function toSingular(label: string): string {
    if (label.endsWith("ies")) return `${label.slice(0, -3)}y`;
    if (label.endsWith("s")) return label.slice(0, -1);
    return label;
}

function getDynamicSegmentLabel(segment: string, parentLabel?: string): string {
    const decoded = decodeURIComponent(segment);
    const parentSingular = parentLabel ? toSingular(parentLabel) : "Item";

    if (decoded === "new") {
        return `Create ${parentSingular}`;
    }

    if (decoded === "edit") {
        return `Edit ${parentSingular}`;
    }

    const looksLikeId = /^\d+$/.test(decoded) || /^[0-9a-f-]{8,}$/i.test(decoded);
    if (looksLikeId) {
        return `${parentSingular} Details`;
    }

    return toTitleCase(decoded);
}

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname() ?? "/settings";
    const [settingsSearch, setSettingsSearch] = useState("");
    const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});

    const filteredSections = useMemo(() => {
        const search = settingsSearch.trim().toLowerCase();
        if (!search) {
            return SETTINGS_NAV_SECTIONS;
        }

        return SETTINGS_NAV_SECTIONS
            .map((section) => ({
                ...section,
                items: section.items.filter((item) => {
                    const haystack = `${item.label} ${item.description}`.toLowerCase();
                    return haystack.includes(search);
                }),
            }))
            .filter((section) => section.items.length > 0);
    }, [settingsSearch]);

    const breadcrumbItems = useMemo<BreadcrumbItem[]>(() => {
        const segments = pathname.split("/").filter(Boolean);
        const settingsSegments = segments.slice(1);
        const items: BreadcrumbItem[] = [{ label: "Settings", href: "/settings" }];

        if (settingsSegments.length === 0) {
            return items;
        }

        const sectionHref = `/settings/${settingsSegments[0]}`;
        const matchedSectionItem = SETTINGS_NAV_ITEMS.find((item) => item.href === sectionHref);
        const overrideSectionLabel = SETTINGS_BREADCRUMB_OVERRIDES[settingsSegments[0]];
        items.push({
            label: overrideSectionLabel ?? matchedSectionItem?.label ?? getDynamicSegmentLabel(settingsSegments[0]),
            href: sectionHref,
        });

        settingsSegments.slice(1).forEach((segment) => {
            const mappedHref = `/settings/${segment}`;
            const mappedItem = SETTINGS_NAV_ITEMS.find((item) => item.href === mappedHref);
            const parentLabel = items[items.length - 1]?.label;

            if (mappedItem) {
                items.push({ label: mappedItem.label, href: mappedItem.href });
                return;
            }
            const overrideLabel = SETTINGS_BREADCRUMB_OVERRIDES[segment];
            items.push({ label: overrideLabel ?? getDynamicSegmentLabel(segment, parentLabel) });
        });

        return items;
    }, [pathname]);

    return (
        <div style={{ display: "flex", flexDirection: "row", gap: "24px", height: "calc(100vh - 112px)", overflow: "hidden" }}>
            {/* Sidebar */}
            <aside style={{ width: "256px", flexShrink: 0, overflowY: "auto", paddingBottom: "24px" }}>
                <div className="rounded-xl border bg-white dark:bg-slate-800 p-3 shadow-sm">
                    <div className="mb-3">
                        <h1 className="text-lg font-semibold text-gray-900 dark:text-slate-50">Settings</h1>
                        <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">Organization configuration and controls</p>
                    </div>
                    <div className="mb-3">
                        <div className="relative">
                            <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
                            <Input
                                value={settingsSearch}
                                onChange={(event) => setSettingsSearch(event.target.value)}
                                className="h-9 pl-9"
                                placeholder="Search settings..."
                                aria-label="Search settings"
                            />
                        </div>
                    </div>
                    <nav className="space-y-3">
                        {filteredSections.map((section) => {
                            const sectionHasActiveItem = section.items.some((item) => pathname.startsWith(item.href));
                            const isCollapsed = collapsedSections[section.label] ?? false;
                            const isOpen = sectionHasActiveItem || !isCollapsed;

                            return (
                                <div key={section.label} className="space-y-1">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setCollapsedSections((prev) => ({
                                                ...prev,
                                                [section.label]: !(prev[section.label] ?? false),
                                            }))
                                        }
                                        className="flex w-full items-center gap-1 px-2 pt-1 text-left text-[11px] font-semibold uppercase tracking-wide text-gray-400 hover:text-gray-600"
                                        aria-expanded={isOpen ? "true" : "false"}
                                    >
                                        <ChevronDown className={cn("size-3.5 transition-transform", !isOpen && "-rotate-90")} />
                                        {section.label}
                                    </button>

                                    {isOpen &&
                                        section.items.map((item) => {
                                            const isActive = pathname.startsWith(item.href);
                                            return (
                                                <Link
                                                    key={item.href}
                                                    href={item.href}
                                                    className={cn(
                                                        "group flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors",
                                                        isActive
                                                            ? "bg-primary/10 text-primary"
                                                            : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                                                    )}
                                                >
                                                    <item.icon className={cn("size-4 shrink-0", isActive ? "text-primary" : "text-gray-400")} />
                                                    <span>{item.label}</span>
                                                </Link>
                                            );
                                        })}
                                </div>
                            );
                        })}

                        {filteredSections.length === 0 && (
                            <p className="px-2 py-2 text-sm text-gray-500">No settings match your search.</p>
                        )}
                    </nav>
                </div>
            </aside>

            {/* Content */}
            <div style={{ flex: 1, minWidth: 0, overflowY: "auto", paddingBottom: "24px" }}>
                <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm text-gray-500 mb-4">
                    {breadcrumbItems.map((item, index) => {
                        const isLast = index === breadcrumbItems.length - 1;
                        return (
                            <div key={`${item.label}-${index}`} className="flex items-center gap-1">
                                {index > 0 && <ChevronRight className="size-3.5 text-gray-400" />}
                                {item.href && !isLast ? (
                                    <Link href={item.href} className="hover:text-gray-700">
                                        {item.label}
                                    </Link>
                                ) : (
                                    <span className={cn(isLast ? "font-medium text-gray-900" : "text-gray-500")}>{item.label}</span>
                                )}
                            </div>
                        );
                    })}
                </nav>
                {children}
            </div>
        </div>
    );
}
