import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "@radix-ui/react-slot"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center justify-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-all",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground border-transparent",
        secondary: "bg-secondary text-secondary-foreground border-transparent",
        destructive: "bg-destructive/10 text-destructive border-transparent",
        outline: "border-border text-foreground bg-transparent",
        ghost: "bg-transparent text-muted-foreground border-transparent",
        // Color variants for leads/contacts
        blue: "bg-blue-100 text-blue-700 border-blue-200",
        green: "bg-green-100 text-green-700 border-green-200",
        purple: "bg-purple-100 text-purple-700 border-purple-200",
        pink: "bg-pink-100 text-pink-700 border-pink-200",
        orange: "bg-orange-100 text-orange-700 border-orange-200",
        gray: "bg-gray-100 text-gray-600 border-gray-200",
        yellow: "bg-yellow-100 text-yellow-700 border-yellow-200",
        red: "bg-red-100 text-red-700 border-red-200",
        amber: "bg-amber-50 text-amber-700 border-amber-200",
        cyan: "bg-cyan-100 text-cyan-700 border-cyan-200",
        emerald: "bg-emerald-100 text-emerald-700 border-emerald-200",
        // Stage variants for contacts
        lead: "bg-amber-50 text-amber-700 border-amber-200",
        customer: "bg-green-50 text-green-700 border-green-200",
        prospect: "bg-blue-50 text-blue-700 border-blue-200",
        deal: "bg-purple-50 text-purple-700 border-purple-200",
        // Status variants for products
        active: "bg-green-100 text-green-700 border-green-200",
        inactive: "bg-gray-100 text-gray-500 border-gray-200",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
