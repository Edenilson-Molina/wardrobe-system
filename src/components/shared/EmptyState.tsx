import { ReactNode } from "react";
import { type LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}

export const EmptyState = ({
  icon: Icon,
  title,
  description,
  action,
}: EmptyStateProps) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-atelier-enter flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-[#CDC6BA] bg-white/85 px-6 py-12 text-center shadow-[0_12px_28px_-16px_rgba(20,35,52,0.08)] dark:border-[#2B3B4E] dark:bg-[#111C2B]/90 dark:shadow-[0_12px_28px_-16px_rgba(0,0,0,0.35)]"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#CDC6BA]/70 bg-[#F5EDE1] text-[#7C5730] dark:border-[#2B3B4E] dark:bg-[#162436] dark:text-[#EEBD8E]">
        <Icon aria-hidden="true" className="h-6 w-6" />
      </div>

      <div className="max-w-md space-y-1">
        <h2 className="font-['Crimson_Pro',serif] text-2xl font-semibold text-[#1E1B14] dark:text-[#EDF2F7]">
          {title}
        </h2>
        <p className="text-sm text-[#4B463E] dark:text-[#B4C0CE]">{description}</p>
      </div>

      {action && <div className="pt-1">{action}</div>}
    </div>
  );
};
