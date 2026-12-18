import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Separa un sufijo de género entre paréntesis (ej. "Camisa (hombre)") del nombre base de la prenda.
 */
export function parsePrendaNombre(rawName: string): { nombre: string; genero: string | null } {
  const match = rawName.match(/^(.*?)\s*\((hombre|mujer|unisex)\)\s*$/i);
  if (!match) return { nombre: rawName, genero: null };
  const rawGenero = match[2].toLowerCase();
  const genero = rawGenero.charAt(0).toUpperCase() + rawGenero.slice(1);
  return { nombre: match[1].trim(), genero };
}

/**
 * Convierte claves técnicas de medidas (ej. "largo_manga") en etiquetas legibles ("Largo manga").
 */
export function formatMedidaLabel(campo: string): string {
  const clean = campo.replace(/_/g, " ").trim();
  if (!clean) return campo;
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

export const RELACIONES_DESTINATARIO = [
  "Titular",
  "Cónyuge",
  "Hijo/a",
  "Padre/Madre",
  "Hermano/a",
  "Familiar",
  "Otro",
] as const;

/**
 * Aplica máscara 0000-0000 (8 dígitos) para teléfonos y WhatsApp.
 */
export function formatTelefonoMask(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 4) return digits;
  return `${digits.slice(0, 4)}-${digits.slice(4)}`;
}

export const GENEROS_PERSONA = ["Hombre", "Mujer"] as const;

/**
 * Filtra tipos de prenda según el género del cliente/destinatario (incluyendo Unisex).
 * Si no hay género definido, retorna todas las prendas.
 */
export function filtrarPrendasPorGenero<T extends { genero?: string | null }>(
  tiposPrenda: T[],
  genero?: string | null
): T[] {
  const normalized = genero?.trim().toLowerCase();
  if (!normalized || normalized === "unisex") return tiposPrenda;
  return tiposPrenda.filter((t) => {
    const tg = t.genero?.trim().toLowerCase();
    return tg === normalized || tg === "unisex";
  });
}
