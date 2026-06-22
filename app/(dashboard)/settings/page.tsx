"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { SETTINGS_NAV_SECTIONS } from "@/lib/navigation/settings-nav";
import { useCurrentPermissions } from "@/hooks/use-current-permissions";
import { filterPermissionedSections } from "@/lib/permissions";

export default function SettingsPage() {
    const { permissionKeys, hasFullAccess } = useCurrentPermissions();
    const visibleSections = filterPermissionedSections(SETTINGS_NAV_SECTIONS, permissionKeys, hasFullAccess);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-gray-900">Settings</h1>
                <p className="text-sm text-gray-500 mt-1">
                    Manage your workspace configuration.
                </p>
            </div>

            {visibleSections.map((section) => (
                <section key={section.label} className="space-y-3">
                    <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">{section.label}</h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {section.items.map((item) => (
                            <Link key={item.href} href={item.href}>
                                <Card className="h-full cursor-pointer transition-shadow hover:shadow-md">
                                    <CardContent className="flex items-start gap-4 p-6">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/5">
                                            <item.icon className="h-5 w-5 text-primary" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-900">{item.label}</h3>
                                            <p className="mt-1 text-sm text-gray-500">{item.description}</p>
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>
                        ))}
                    </div>
                </section>
            ))}
        </div>
    );
}
