import { LayoutGrid, Table2 } from "lucide-react";

import { cn } from "@/lib/utils";

type ViewMode = "cards" | "table";

interface ViewToggleProps {
  value: ViewMode;
  onChange: (value: ViewMode) => void;
}

const options = [
  { value: "cards", label: "Vista en tarjetas", Icon: LayoutGrid },
  { value: "table", label: "Vista en tabla", Icon: Table2 },
] as const;

const STEP_CLASS = "translate-x-9";

export function ViewToggle({ value, onChange }: ViewToggleProps) {
  const activeIndex = options.findIndex((option) => option.value === value);

  return (
    <div className="relative hidden h-11 items-center rounded-full bg-[#EFE7DB]/70 p-1 md:inline-flex dark:bg-[#0B131E]">
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute left-1 top-1 h-9 w-9 rounded-full bg-[#142334] shadow-sm transition-transform duration-300 ease-out motion-reduce:transition-none dark:bg-[#264363]",
          activeIndex === 1 ? STEP_CLASS : "translate-x-0"
        )}
      />
      {options.map(({ value: optionValue, label, Icon }) => {
        const isActive = value === optionValue;
        return (
          <button
            key={optionValue}
            type="button"
            aria-label={label}
            aria-pressed={isActive}
            title={label}
            onClick={() => onChange(optionValue)}
            className={cn(
              "relative z-10 inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B4885D]/40 motion-reduce:transition-none",
              isActive
                ? "text-white"
                : "text-[#4B463E] hover:text-[#254D70] dark:text-[#B4C0CE] dark:hover:text-[#EDF2F7]"
            )}
          >
            <Icon aria-hidden="true" className="h-4 w-4" />
          </button>
        );
      })}
    </div>
  );
}
