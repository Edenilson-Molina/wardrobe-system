import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[10px] text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#142334] dark:focus-visible:ring-[#264363] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-[#142334] text-white shadow-sm hover:bg-[#1E3148] dark:bg-[#264363] dark:hover:bg-[#273A54]",
        destructive:
          "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
        warning:
          "bg-warning text-warning-foreground shadow-sm hover:bg-warning/90",
        info:
          "bg-info text-info-foreground shadow-sm hover:bg-info/90",
        success:
          "bg-success text-success-foreground shadow-sm hover:bg-success/90",
        outline:
          "border border-[#CDC6BA] bg-white text-[#254D70] shadow-sm hover:bg-[#EFE7DB] dark:border-[#2B3B4E] dark:bg-[#162436] dark:text-[#EDF2F7] dark:hover:bg-[#1E2F45]",
        secondary:
          "border border-[#CDC6BA]/70 bg-[#FBF3E6] text-[#254D70] shadow-sm hover:bg-[#EFE7DB] dark:border-[#2B3B4E] dark:bg-[#162436] dark:text-[#EDF2F7] dark:hover:bg-[#1E2F45]",
        ghost:
          "text-[#254D70] hover:bg-[#EFE7DB] hover:text-[#254D70] dark:text-[#B4C0CE] dark:hover:bg-[#1E2F45] dark:hover:text-[#EDF2F7]",
        link: "text-[#7C5730] underline-offset-4 hover:underline dark:text-[#EEBD8E]",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-10 rounded-md px-6",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
