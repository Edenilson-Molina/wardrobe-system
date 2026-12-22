import { useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const MESES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

const DIAS_SEMANA = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sa", "Do"];

function parseIsoDate(iso?: string): Date | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatDisplayDate(iso?: string): string {
  const dt = parseIsoDate(iso);
  if (!dt) return "";
  const d = String(dt.getDate()).padStart(2, "0");
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const y = dt.getFullYear();
  return `${d}/${m}/${y}`;
}

interface DatePickerProps {
  id?: string;
  value?: string;
  onChange: (value: string) => void;
  min?: string;
  placeholder?: string;
  allowClear?: boolean;
  align?: "start" | "center" | "end";
  className?: string;
  "aria-invalid"?: boolean;
}

export function DatePicker({
  id,
  value,
  onChange,
  min,
  placeholder = "Seleccionar fecha",
  allowClear = true,
  align = "start",
  className,
  "aria-invalid": ariaInvalid,
}: DatePickerProps) {
  const selected = useMemo(() => parseIsoDate(value), [value]);
  const minDate = useMemo(() => parseIsoDate(min), [min]);
  const [open, setOpen] = useState(false);

  const initialView = selected ?? minDate ?? new Date();
  const [viewYear, setViewYear] = useState(initialView.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialView.getMonth());

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      const base = selected ?? minDate ?? new Date();
      setViewYear(base.getFullYear());
      setViewMonth(base.getMonth());
    }
    setOpen(nextOpen);
  };

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const calendarDays = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startOffset = (firstOfMonth.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrev = new Date(viewYear, viewMonth, 0).getDate();

    const cells: Array<{
      date: Date;
      iso: string;
      inMonth: boolean;
      disabled: boolean;
    }> = [];

    for (let i = startOffset - 1; i >= 0; i--) {
      const d = new Date(viewYear, viewMonth - 1, daysInPrev - i);
      cells.push({
        date: d,
        iso: toIsoDate(d),
        inMonth: false,
        disabled: Boolean(minDate && d < minDate),
      });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(viewYear, viewMonth, day);
      cells.push({
        date: d,
        iso: toIsoDate(d),
        inMonth: true,
        disabled: Boolean(minDate && d < minDate),
      });
    }

    while (cells.length < 42) {
      const nextDay = cells.length - (startOffset + daysInMonth) + 1;
      const d = new Date(viewYear, viewMonth + 1, nextDay);
      cells.push({
        date: d,
        iso: toIsoDate(d),
        inMonth: false,
        disabled: Boolean(minDate && d < minDate),
      });
    }

    return cells;
  }, [viewYear, viewMonth, minDate]);

  const todayIso = toIsoDate(new Date());
  const todayDate = parseIsoDate(todayIso)!;
  const canPickToday = !minDate || todayDate >= minDate;

  const formatted = formatDisplayDate(value);

  return (
    <DropdownMenu modal={false} open={open} onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          aria-invalid={ariaInvalid}
          className={cn(
            "h-10 w-full justify-between rounded-[10px] border-[#CDC6BA] bg-white px-3 text-left text-sm font-normal tabular-nums text-[#1E1B14] shadow-none hover:bg-[#FBF3E6]/60 dark:border-[#2B3B4E] dark:bg-[#111C2B] dark:text-[#EDF2F7] dark:hover:bg-[#162436]",
            !formatted && "text-[#4B463E]/70 dark:text-[#B4C0CE]/70",
            ariaInvalid &&
              "border-[#BA1A1A] focus-visible:ring-[#BA1A1A]/30 dark:border-[#FFB4AB]",
            className
          )}
        >
          <span className="truncate">{formatted || placeholder}</span>
          <CalendarDays className="ml-2 h-4 w-4 shrink-0 text-[#7C5730] dark:text-[#EEBD8E]" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align={align}
        sideOffset={6}
        className="w-[280px] rounded-2xl border-[#CDC6BA]/80 bg-white p-3 shadow-lg dark:border-[#2B3B4E] dark:bg-[#111C2B]"
      >
        <div className="mb-2 flex items-center justify-between gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={prevMonth}
            aria-label="Mes anterior"
            className="h-7 w-7 rounded-lg"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm font-semibold text-[#142334] dark:text-[#EDF2F7]">
            {MESES[viewMonth]} {viewYear}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={nextMonth}
            aria-label="Mes siguiente"
            className="h-7 w-7 rounded-lg"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center">
          {DIAS_SEMANA.map((d) => (
            <span
              key={d}
              className="py-1 text-[11px] font-medium text-[#7C5730] dark:text-[#EEBD8E]"
            >
              {d}
            </span>
          ))}

          {calendarDays.map((cell) => {
            const isSelected = cell.iso === value;
            const isToday = cell.iso === todayIso;
            return (
              <button
                key={cell.iso}
                type="button"
                disabled={cell.disabled}
                onClick={() => {
                  onChange(cell.iso);
                  setOpen(false);
                }}
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-lg text-xs tabular-nums transition-colors",
                  cell.disabled && "cursor-not-allowed opacity-35",
                  !cell.disabled &&
                    !isSelected &&
                    "hover:bg-[#F5EDE1] dark:hover:bg-[#1E2F45]",
                  !cell.inMonth &&
                    !isSelected &&
                    "text-[#4B463E]/45 dark:text-[#B4C0CE]/45",
                  cell.inMonth &&
                    !isSelected &&
                    "text-[#1E1B14] dark:text-[#EDF2F7]",
                  isToday &&
                    !isSelected &&
                    "border border-[#B4885D]/70 font-semibold text-[#7C5730] dark:border-[#EEBD8E]/60 dark:text-[#EEBD8E]",
                  isSelected &&
                    "bg-[#142334] font-semibold text-white dark:bg-[#EEBD8E] dark:text-[#0B131E]"
                )}
              >
                {cell.date.getDate()}
              </button>
            );
          })}
        </div>

        <div className="mt-2.5 flex items-center justify-between border-t border-[#CDC6BA]/50 pt-2 dark:border-[#2B3B4E]/60">
          {allowClear ? (
            <button
              type="button"
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
              className="rounded-md px-2 py-1 text-xs font-medium text-[#4B463E] transition-colors hover:bg-[#F5EDE1] dark:text-[#B4C0CE] dark:hover:bg-[#1E2F45]"
            >
              Limpiar
            </button>
          ) : (
            <span />
          )}
          {canPickToday && (
            <button
              type="button"
              onClick={() => {
                onChange(todayIso);
                setOpen(false);
              }}
              className="rounded-md px-2 py-1 text-xs font-medium text-[#7C5730] transition-colors hover:bg-[#F5EDE1] dark:text-[#EEBD8E] dark:hover:bg-[#1E2F45]"
            >
              Hoy
            </button>
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
