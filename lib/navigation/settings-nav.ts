import {
    UserCog,
    ShieldCheck,
} from "lucide-react";
import type { PermissionedNavItem, PermissionedNavSection } from "@/lib/permissions";

export interface SettingsNavItem extends PermissionedNavItem {
    description: string;
}

export interface SettingsNavSection extends Omit<PermissionedNavSection, "items"> {
    items: SettingsNavItem[];
}

export const SETTINGS_NAV_SECTIONS: SettingsNavSection[] = [
    {
        label: "Organization",
        items: [
            {
                href: "/settings/team",
                label: "Team",
                description: "Manage members, roles, and invitations",
                icon: UserCog,
                requiredPermissions: ["team:read", "team:invite", "team:remove"],
            },
            {
                href: "/settings/roles",
                label: "Roles",
                description: "Define role permissions and access levels",
                icon: ShieldCheck,
                requiredPermissions: ["roles:read", "roles:write"],
            },
            // {
            //     href: "/settings/tags/access",
            //     label: "Tag Access",
            //     description: "Manage tag permissions for roles, teams, and users",
            //     icon: Tag,
            // },
        ],
    },
    // {
    //     label: "System",
    //     items: [
    //         {
    //             href: "/settings/telephony",
    //             label: "Telephony",
    //             description: "Exotel credentials, caller ID, and outbound calling",
    //             icon: Phone,
    //         },
    //         {
    //             href: "/settings/integrations",
    //             label: "Integrations",
    //             description: "WhatsApp (AutoChats) API and messaging",
    //             icon: Plug,
    //         },
    //         {
    //             href: "/settings/trash",
    //             label: "Trash",
    //             description: "Restore or permanently delete archived records",
    //             icon: Trash2,
    //         },
    //         {
    //             href: "/settings/webhooks",
    //             label: "Webhooks",
    //             description: "Configure event endpoints for external systems",
    //             icon: Webhook,
    //         },
    //         {
    //             href: "/settings/api-keys",
    //             label: "API Keys",
    //             description: "Manage API keys for integrations",
    //             icon: Key,
    //         },
    //         {
    //             href: "/settings/audit",
    //             label: "Audit Logs",
    //             description: "Review immutable system activity logs",
    //             icon: ShieldAlert,
    //         },
    //     ],
    // },
];

export const SETTINGS_NAV_ITEMS: SettingsNavItem[] = SETTINGS_NAV_SECTIONS.flatMap((section) => section.items);

