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
  size = 56,
  showWordmark = false,
  tone = "dark",
}: WardrobeLogoProps) => {
  const goldThreadId = useId();
  const isLight = tone === "light";
  const strokeColor = isLight ? "#FFFFFF" : "#18273B";
  const maskFill = isLight ? "#142334" : "#FAF6EE";
  const titleColor = isLight ? "text-white" : "text-[#1E1B14]";
  const subtitleColor = isLight ? "text-[#EAF1FF]" : "text-[#4B463E]";

  return (
    <div className={cn("inline-flex items-center gap-3.5", className)}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="110 35 380 500"
        width={size}
        height={size}
        aria-label="Atelier Elmer"
        className="shrink-0"
      >
        <defs>
          <linearGradient id={goldThreadId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D4AF37" />
            <stop offset="45%" stopColor="#F1D57E" />
            <stop offset="75%" stopColor="#C59B27" />
            <stop offset="100%" stopColor="#B0841E" />
          </linearGradient>
        </defs>

        <g fill="none" stroke={strokeColor} strokeWidth="5.5" strokeLinecap="round">
          <path d="M 142 238 A 168 168 0 0 0 143 375" />
          <path d="M 452 222 A 168 168 0 0 1 446 392" />
        </g>

        <g
          fill="none"
          stroke={`url(#${goldThreadId})`}
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M 168 165 C 215 105, 295 85, 338 92 C 365 96, 362 55, 325 52 C 288 49, 282 95, 315 112 C 355 132, 412 128, 425 148" />
          <path d="M 358 118 C 365 165, 332 208, 298 232" />
          <path d="M 426 156 C 452 205, 442 288, 398 318 C 368 338, 355 302, 382 285 C 412 268, 462 308, 452 365 C 442 415, 388 432, 365 405 C 345 382, 372 355, 398 378 C 425 402, 405 468, 345 498 C 292 522, 238 518, 212 505" />
          <path d="M 205 322 C 155 348, 145 415, 178 455 C 212 492, 288 472, 348 452 C 378 442, 395 465, 408 492" />
        </g>

        <g transform="translate(250, 295) rotate(-16)">
          <path
            d="M -68 62 L -68 76 A 68 20 0 0 0 68 76 L 68 62 Z"
            fill={maskFill}
            stroke={strokeColor}
            strokeWidth="5.5"
            strokeLinejoin="round"
          />
          <ellipse
            cx="0"
            cy="62"
            rx="68"
            ry="20"
            fill={maskFill}
            stroke={strokeColor}
            strokeWidth="5.5"
          />
          <path
            d="M -52 -62 L -52 62 A 52 15 0 0 0 52 62 L 52 -62 Z"
            fill={maskFill}
            stroke={strokeColor}
            strokeWidth="5.5"
          />

          <g
            fill="none"
            stroke={`url(#${goldThreadId})`}
            strokeWidth="4.5"
            strokeLinecap="round"
          >
            <path d="M -51 -48 Q 0 -33 51 -48" />
            <path d="M -51 -37 Q 0 -22 51 -37" />
            <path d="M -51 -26 Q 0 -11 51 -26" />
            <path d="M -51 -15 L 48 -4" />
            <path d="M -51 -4 L 51 9" />
            <path d="M 51 -16 L -48 4" />
            <path d="M 51 -4 L -51 16" />
            <path d="M -51 24 Q 0 39 51 24" />
            <path d="M -51 35 Q 0 50 51 35" />
            <path d="M -51 46 Q 0 61 51 46" />
            <path d="M -51 56 Q 0 70 51 56" />
          </g>

          <path
            d="M -52 -62 L -52 62 A 52 15 0 0 0 52 62 L 52 -62"
            fill="none"
            stroke={strokeColor}
            strokeWidth="5.5"
          />
          <path
            d="M -68 -76 L -68 -62 A 68 20 0 0 0 68 -62 L 68 -76 Z"
            fill={maskFill}
            stroke={strokeColor}
            strokeWidth="5.5"
            strokeLinejoin="round"
          />
          <ellipse
            cx="0"
            cy="-76"
            rx="68"
            ry="20"
            fill={maskFill}
            stroke={strokeColor}
            strokeWidth="5.5"
          />
          <ellipse
            cx="0"
            cy="-76"
            rx="22"
            ry="6.5"
            fill="none"
            stroke={strokeColor}
            strokeWidth="5"
          />
        </g>

        <g>
          <path
            d="M 182 456 L 412 122 C 419 112, 430 118, 424 129 L 182 456 Z"
            fill={maskFill}
            stroke={strokeColor}
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <ellipse
            cx="406"
            cy="141"
            rx="4.2"
            ry="13"
            transform="rotate(35 406 141)"
            fill={maskFill}
            stroke={strokeColor}
            strokeWidth="4"
          />
          <path
            d="M 405 141 C 414 146, 422 151, 426 156"
            fill="none"
            stroke={`url(#${goldThreadId})`}
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>
      </svg>

      {showWordmark && (
        <div className="text-left leading-tight">
          <p
            className={cn(
              "text-[15px] font-semibold tracking-widest uppercase",
              titleColor
            )}
          >
            Atelier Elmer
          </p>
          <p
            className={cn(
              "text-[11px] font-medium uppercase tracking-[0.8px]",
              subtitleColor
            )}
          >
            Taller de confección
          </p>
        </div>
      )}
    </div>
  );
};
