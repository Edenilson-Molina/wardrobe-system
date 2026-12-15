import { useId } from "react";
import { cn } from "@/lib/utils";

interface WardrobeLogoProps {
  className?: string;
  size?: number;
  showWordmark?: boolean;
  tone?: "light" | "dark";
}

export const WardrobeLogo = ({
  className,
  size = 44,
  showWordmark = false,
  tone = "dark",
}: WardrobeLogoProps) => {
  const gradientId = useId();
  const titleColor = tone === "light" ? "text-[#EFE4D2]" : "text-foreground";
  const subtitleColor =
    tone === "light" ? "text-[#EFE4D2]/75" : "text-muted-foreground";

  return (
    <div className={cn("inline-flex items-center gap-3", className)}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        width={size}
        height={size}
        fill="none"
        aria-label="Wardrobe"
        className="shrink-0 drop-shadow-sm"
      >
        <defs>
          <linearGradient
            id={gradientId}
            x1="6"
            y1="4"
            x2="58"
            y2="60"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="#254E70" />
            <stop offset="1" stopColor="#14293B" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill={`url(#${gradientId})`} />
        <rect
          x="4.5"
          y="4.5"
          width="55"
          height="55"
          rx="12.5"
          stroke="#EFE4D2"
          strokeOpacity="0.28"
          strokeWidth="1"
          strokeDasharray="2.5 3"
        />
        <path
          d="M29.4 14.4a2.6 2.6 0 1 1 5.2 0c0 1.45-2.6 2.1-2.6 3.7v2.1"
          stroke="#D9A75A"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M14 28.5 32 20.2 50 28.5"
          stroke="#EFE4D2"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M32 24.4 34.1 26.5 32 28.6 29.9 26.5Z" fill="#D9A75A" />
        <path
          d="M16.5 28.5 23.5 47 32 33.8 40.5 47 47.5 28.5"
          stroke="#EFE4D2"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {showWordmark && (
        <div className="text-left leading-tight">
          <p className={cn("text-lg font-bold tracking-[0.14em]", titleColor)}>
            WARDROBE
          </p>
          <p
            className={cn(
              "text-[10px] font-medium uppercase tracking-[0.24em]",
              subtitleColor
            )}
          >
            Taller de Confección
          </p>
        </div>
      )}
    </div>
  );
};
