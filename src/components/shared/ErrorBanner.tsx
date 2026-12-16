import { useEffect, useRef } from "react";
import { AlertCircle, X } from "lucide-react";

interface ErrorBannerProps {
  message: string;
  onDismiss?: () => void;
}

export const ErrorBanner = ({ message, onDismiss }: ErrorBannerProps) => {
  const bannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (message && bannerRef.current) {
      bannerRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [message]);

  if (!message) return null;

  return (
    <div
      ref={bannerRef}
      role="alert"
      aria-live="assertive"
      className="animate-atelier-enter flex items-start gap-3 rounded-xl border border-[#BA1A1A]/40 bg-[#FFDAD6] px-4 py-3.5 text-sm text-[#410002] shadow-sm dark:border-[#FFB4AB]/40 dark:bg-[#93000A]/50 dark:text-[#FFDAD6]"
    >
      <AlertCircle
        aria-hidden="true"
        className="mt-0.5 h-5 w-5 shrink-0 text-[#BA1A1A] dark:text-[#FFB4AB]"
      />
      <p className="flex-1 font-medium leading-relaxed">{message}</p>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Cerrar mensaje de error"
          className="shrink-0 rounded-md p-1 text-[#410002]/70 transition-colors hover:bg-[#BA1A1A]/10 hover:text-[#410002] dark:text-[#FFDAD6]/80 dark:hover:bg-[#FFB4AB]/10 dark:hover:text-[#FFDAD6]"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};
