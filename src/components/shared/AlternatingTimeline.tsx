import { Check, type LucideIcon } from "lucide-react";

export interface TimelineStepItem {
  key: string;
  code: string;
  label: string;
  description: string;
  icon: LucideIcon;
  date?: string | null;
}

interface AlternatingTimelineProps {
  steps: readonly TimelineStepItem[];
  currentStepIndex: number;
  ariaLabel: string;
  className?: string;
}

/**
 * Línea de tiempo horizontal alternada en escritorio y vertical en móvil.
 */
export function AlternatingTimeline({
  steps,
  currentStepIndex,
  ariaLabel,
  className = "",
}: AlternatingTimelineProps) {
  return (
    <section aria-label={ariaLabel} className={className}>
      <ol className="flex flex-col gap-4 md:grid md:grid-cols-4 md:gap-0">
        {steps.map((step, index) => {
          const StepIcon = step.icon;
          const isDone = currentStepIndex > index;
          const isCurrent = currentStepIndex === index;
          const isReached = currentStepIndex >= index;
          const isFirst = index === 0;
          const isLast = index === steps.length - 1;
          const isTopCard = index % 2 === 0;

          const statusLabel = isCurrent
            ? "Etapa actual"
            : isDone
              ? "Completado"
              : "Pendiente";

          const metaBlock = (
            <div
              className={`flex flex-col justify-center px-2 ${
                isTopCard
                  ? "md:items-center md:pt-2 md:text-center"
                  : "md:items-center md:pb-2 md:text-center"
              }`}
            >
              <span
                className={`text-[11px] font-semibold uppercase tracking-[0.06em] ${
                  isCurrent
                    ? "text-[#7C5730] dark:text-[#EEBD8E]"
                    : isDone
                      ? "text-[#1F6E43] dark:text-[#7CE0A6]"
                      : "text-[#4B463E]/70 dark:text-[#B4C0CE]/60"
                }`}
              >
                {statusLabel}
              </span>
              {step.date && (
                <span className="mt-0.5 text-xs tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
                  {step.date}
                </span>
              )}
            </div>
          );

          const cardBlock = (
            <div
              className={`rounded-xl border p-3.5 transition-colors ${
                isCurrent
                  ? "border-[#B4885D] bg-white shadow-sm dark:border-[#EEBD8E]/70 dark:bg-[#111C2B]"
                  : isDone
                    ? "border-[#CDC6BA]/80 bg-white/80 dark:border-[#2B3B4E] dark:bg-[#111C2B]/70"
                    : "border-[#CDC6BA]/50 bg-[#FBF3E6]/40 opacity-75 dark:border-[#2B3B4E]/50 dark:bg-[#162436]/30"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-[10px] font-semibold uppercase tracking-[0.08em] tabular-nums ${
                    isCurrent
                      ? "text-[#7C5730] dark:text-[#EEBD8E]"
                      : "text-[#4B463E]/70 dark:text-[#B4C0CE]/70"
                  }`}
                >
                  {step.code}
                </span>
                {isCurrent && (
                  <span className="rounded-full bg-[#FFEEE0] px-2 py-0.5 text-[10px] font-semibold text-[#472A06] dark:bg-[#332414] dark:text-[#FFDCBD]">
                    Actual
                  </span>
                )}
              </div>
              <h3
                className={`mt-1 text-sm font-semibold ${
                  isReached
                    ? "text-[#1E1B14] dark:text-[#EDF2F7]"
                    : "text-[#4B463E]/80 dark:text-[#B4C0CE]/70"
                }`}
              >
                {step.label}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#4B463E] dark:text-[#B4C0CE]">
                {step.description}
              </p>
            </div>
          );

          return (
            <li
              key={step.key}
              className="relative flex items-start gap-3 md:grid md:grid-rows-[1fr_auto_1fr] md:gap-0"
            >
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={`absolute bottom-[-1rem] left-[18px] top-10 w-0.5 md:hidden ${
                    isDone
                      ? "bg-[#B4885D] dark:bg-[#EEBD8E]"
                      : "bg-[#CDC6BA]/70 dark:bg-[#2B3B4E]"
                  }`}
                />
              )}

              <div className="hidden md:flex md:h-full md:items-end md:px-2">
                <div className="w-full">{isTopCard ? cardBlock : metaBlock}</div>
              </div>

              <div className="relative z-10 flex shrink-0 items-center md:my-3 md:w-full">
                <span
                  aria-hidden="true"
                  className={`hidden h-0.5 flex-1 md:block ${
                    isFirst
                      ? "bg-transparent"
                      : isReached
                        ? "bg-[#B4885D] dark:bg-[#EEBD8E]"
                        : "bg-[#CDC6BA]/70 dark:bg-[#2B3B4E]"
                  }`}
                />

                <span
                  aria-hidden="true"
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                    isCurrent
                      ? "border-[#142334] bg-[#142334] text-white ring-4 ring-[#FFEEE0] dark:border-[#EEBD8E] dark:bg-[#264363] dark:ring-[#332414]"
                      : isDone
                        ? "border-[#1F6E43] bg-[#1F6E43] text-white dark:border-[#3DA86E] dark:bg-[#1F6E43]"
                        : "border-[#CDC6BA] bg-white text-[#4B463E] dark:border-[#2B3B4E] dark:bg-[#111C2B] dark:text-[#B4C0CE]"
                  }`}
                >
                  {isDone ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <StepIcon className="h-4 w-4" />
                  )}
                </span>

                <span
                  aria-hidden="true"
                  className={`hidden h-0.5 flex-1 md:block ${
                    isLast
                      ? "bg-transparent"
                      : isDone
                        ? "bg-[#B4885D] dark:bg-[#EEBD8E]"
                        : "bg-[#CDC6BA]/70 dark:bg-[#2B3B4E]"
                  }`}
                />
              </div>

              <div className="hidden md:flex md:h-full md:items-start md:px-2">
                <div className="w-full">{isTopCard ? metaBlock : cardBlock}</div>
              </div>

              <div className="min-w-0 flex-1 space-y-1.5 md:hidden">
                {metaBlock}
                {cardBlock}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
