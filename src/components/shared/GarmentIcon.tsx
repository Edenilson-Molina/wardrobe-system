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

export const GarmentIcon = ({ codigoOrNombre, className }: GarmentIconProps) => {
  const normalized = codigoOrNombre.toLowerCase();
  if (normalized.includes("pantalon") || normalized.includes("pantalón")) {
    return <PantsIcon className={className} />;
  }
  return <Shirt aria-hidden="true" className={className} />;
};
