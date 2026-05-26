import type { Metadata } from "next";
import Image from "next/image";
import { AuthBrandingPanel } from "@/components/auth/auth-branding-panel";

export const metadata: Metadata = {
    title: "Login | FoodChow Sales CRM",
    description: "Secure login to FoodChow Sales CRM",
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex min-h-screen w-full font-sans selection:bg-primary/20">
            {/* LEFT: Branding (desktop only) */}
            <AuthBrandingPanel />

            {/* RIGHT: Auth form - subtle gradient; stronger on mobile for premium feel */}
            <div className="flex flex-1 flex-col justify-center bg-gradient-to-br from-background via-muted/25 to-background px-4 py-12 sm:px-6 lg:px-12 xl:px-20 z-10 min-h-screen lg:min-h-0 max-lg:from-indigo-50/50 max-lg:via-background max-lg:to-violet-50/40 dark:max-lg:from-indigo-950/30 dark:max-lg:via-background dark:max-lg:to-violet-950/20">
                <div className="mx-auto w-full max-w-sm sm:max-w-md lg:w-[28rem] animate-in fade-in slide-in-from-bottom-3 duration-500 min-h-0 flex flex-col justify-center lg:justify-start py-8 lg:py-0">
                    {/* Mobile logo */}
                    <div className="mb-8 flex items-center gap-3 lg:hidden">
                        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-border/70 bg-muted/40 shadow-sm">
                            <Image
                                src="/favicon.ico"
                                alt=""
                                width={40}
                                height={40}
                                className="size-full object-contain p-0.5"
                                unoptimized
                                priority
                            />
                        </div>
                        <h1 className="text-xl font-bold tracking-tight text-foreground">
                            FoodChow Sales CRM
                        </h1>
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
