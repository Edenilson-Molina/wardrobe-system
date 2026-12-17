import * as React from "react";

import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-[#B4885D] focus-visible:ring-2 focus-visible:ring-[#B4885D]/25 aria-[invalid=true]:border-[#BA1A1A] aria-[invalid=true]:focus-visible:border-[#BA1A1A] aria-[invalid=true]:focus-visible:ring-[#BA1A1A]/25 dark:aria-[invalid=true]:border-[#FFB4AB] dark:aria-[invalid=true]:focus-visible:border-[#FFB4AB] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
