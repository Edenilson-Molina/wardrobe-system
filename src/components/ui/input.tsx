import * as React from "react"

import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-[#B4885D] focus-visible:ring-2 focus-visible:ring-[#B4885D]/25 aria-[invalid=true]:border-[#BA1A1A] aria-[invalid=true]:focus-visible:border-[#BA1A1A] aria-[invalid=true]:focus-visible:ring-[#BA1A1A]/25 dark:aria-[invalid=true]:border-[#FFB4AB] dark:aria-[invalid=true]:focus-visible:border-[#FFB4AB] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
