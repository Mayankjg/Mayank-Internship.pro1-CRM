import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-40 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-white hover:bg-primary/80 active:bg-primary shadow-sm hover:shadow-md disabled:bg-gray-300 disabled:text-gray-500",
        destructive:
          "bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
        outline:
          "border-2 border-primary bg-transparent text-primary hover:bg-primary/5 active:bg-primary/10 disabled:border-gray-300 disabled:text-gray-400",
        secondary:
          "border-2 border-primary bg-transparent text-primary hover:bg-primary/5 active:bg-primary/10 disabled:border-gray-300 disabled:text-gray-400",
        ghost:
          "bg-transparent text-primary hover:bg-primary/5 active:bg-primary/10 disabled:text-gray-400",
        link: "text-primary underline-offset-4 hover:underline hover:text-primary/80 disabled:text-gray-400",
        accent:
          "bg-primary text-white hover:bg-primary/80 active:bg-primary shadow-sm hover:shadow-md disabled:bg-gray-300 disabled:text-gray-500",
        accentOutline:
          "border-2 border-primary bg-transparent text-primary hover:bg-primary/5 active:bg-primary/10 disabled:border-gray-300 disabled:text-gray-400",
        "danger-outline":
          "border-2 border-[#FF3333] text-[#FF3333] bg-background hover:bg-[#FF3333]/10",
        "success-outline":
          "border-2 border-[#00A884] text-[#00A884] bg-background hover:bg-[#00A884]/10",
        "input-outline":
          "border border-input bg-background text-muted-foreground hover:bg-accent hover:text-accent-foreground shadow-xs",
        hero:
          "bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300",
        heroOutline:
          "border-2 border-primary/30 bg-transparent text-foreground hover:bg-primary/10 hover:border-primary/50 transition-all duration-300",
      },
      size: {
        default: "h-10 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-11 rounded-md px-6 has-[>svg]:px-4",
        xl: "h-14 rounded-xl px-8 text-base font-semibold",
        icon: "size-10",
        "icon-sm": "size-8",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
