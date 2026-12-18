import { Shirt } from "lucide-react";

interface GarmentIconProps {
  codigoOrNombre: string;
  className?: string;
}

const PantsIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <path d="M6 3h12l1.5 18h-5l-2.5-10-2.5 10h-5L6 3z" />
    <path d="M6 7h12" />
  </svg>
);

const DressIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <path d="M8 3l2 4h4l2-4" />
    <path d="M10 7L6 21h12L14 7" />
    <path d="M8.5 12h7" />
  </svg>
);

const SkirtIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <path d="M7 4h10l2 16H5L7 4z" />
    <path d="M6.6 7.5h10.8" />
  </svg>
);

export const GarmentIcon = ({ codigoOrNombre, className }: GarmentIconProps) => {
  const normalized = codigoOrNombre.toLowerCase();
  if (normalized.includes("pantalon") || normalized.includes("pantalón")) {
    return <PantsIcon className={className} />;
  }
  if (normalized.includes("vestido")) {
    return <DressIcon className={className} />;
  }
  if (normalized.includes("falda")) {
    return <SkirtIcon className={className} />;
  }
  return <Shirt aria-hidden="true" className={className} />;
};
