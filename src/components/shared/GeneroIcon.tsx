import { User } from "lucide-react";

interface GeneroIconProps {
  genero: string | null | undefined;
  className?: string;
}

/**
 * Icono tipo silueta (hombre, mujer o unisex) para indicar el género de la prenda junto al destinatario.
 */
export function GeneroIcon({ genero, className = "h-4 w-4" }: GeneroIconProps) {
  const normalized = genero?.trim().toLowerCase();

  if (normalized === "hombre") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-label="Hombre"
        className={className}
      >
        <circle cx="12" cy="4.5" r="2.5" />
        <path d="M9 8.5C7.9 8.5 7 9.4 7 10.5V15h1.5v6.5a1 1 0 0 0 2 0V16h3v5.5a1 1 0 0 0 2 0V15H17v-4.5c0-1.1-.9-2-2-2H9Z" />
      </svg>
    );
  }

  if (normalized === "mujer") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-label="Mujer"
        className={className}
      >
        <circle cx="12" cy="4.5" r="2.5" />
        <path d="M9.5 8.5c-1 0-1.8.65-2.1 1.6L5.5 16.5h3.2v5a1 1 0 0 0 2 0v-5h2.6v5a1 1 0 0 0 2 0v-5h3.2l-1.9-6.4c-.3-.95-1.1-1.6-2.1-1.6h-5Z" />
      </svg>
    );
  }

  if (normalized === "unisex") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-label="Unisex"
        className={className}
      >
        {/* Silueta hombre (izquierda) */}
        <circle cx="7" cy="5.5" r="2" />
        <path d="M4.5 8.5c-.85 0-1.5.65-1.5 1.5v4h1.2v5a.8.8 0 0 0 1.6 0v-4h2.4v4a.8.8 0 0 0 1.6 0v-5H11v-4c0-.85-.65-1.5-1.5-1.5h-5Z" />
        {/* Silueta mujer (derecha) */}
        <circle cx="17" cy="5.5" r="2" />
        <path d="M15 8.5c-.8 0-1.45.5-1.7 1.25L11.8 15.5h2.4V19a.8.8 0 0 0 1.6 0v-3.5h2.4V19a.8.8 0 0 0 1.6 0v-3.5h2.4l-1.5-5.75c-.25-.75-.9-1.25-1.7-1.25h-4Z" />
      </svg>
    );
  }

  return <User className={className} aria-label="Destinatario" />;
}
