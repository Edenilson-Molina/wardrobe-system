import { ActividadProduccion } from "@/features/produccion/types/produccion.interface";
import {
  DiaSemana,
  EstadoBloquePlanificado,
  EstadoPlanProduccion,
} from "../types/planificacion.interface";

export const DIAS_ORDEN: { key: DiaSemana; label: string; short: string }[] = [
  { key: "Monday", label: "Lunes", short: "Lun" },
  { key: "Tuesday", label: "Martes", short: "Mar" },
  { key: "Wednesday", label: "Miércoles", short: "Mié" },
  { key: "Thursday", label: "Jueves", short: "Jue" },
  { key: "Friday", label: "Viernes", short: "Vie" },
  { key: "Saturday", label: "Sábado", short: "Sáb" },
  { key: "Sunday", label: "Domingo", short: "Dom" },
];

export const ACTIVIDADES_ORDEN: ActividadProduccion[] = [
  "Corte",
  "Costura",
  "Prueba",
  "Ajustes",
  "RevisionFinal",
];

export const ESTADO_PLAN_BADGE: Record<
  EstadoPlanProduccion,
  { label: string; className: string }
> = {
  Borrador: {
    label: "Borrador",
    className:
      "border-[#B4885D]/50 bg-[#FFEEE0] text-[#472A06] dark:border-[#EEBD8E]/40 dark:bg-[#332414] dark:text-[#FFDCBD]",
  },
  Confirmado: {
    label: "Confirmado",
    className:
      "border-[#264363]/40 bg-[#EAF1FF] text-[#142334] dark:border-[#D4E4FB]/30 dark:bg-[#1E2F45] dark:text-[#D4E4FB]",
  },
  Cerrado: {
    label: "Cerrado",
    className:
      "border-[#1F6E43]/40 bg-[#1F6E43]/15 text-[#1F6E43] dark:border-[#3DA86E]/40 dark:bg-[#1F6E43]/25 dark:text-[#7CE0A6]",
  },
};

export const ESTADO_BLOQUE_BADGE: Record<
  EstadoBloquePlanificado,
  { label: string; className: string }
> = {
  Pendiente: {
    label: "Pendiente",
    className:
      "border-[#CDC6BA] bg-[#F5EDE1] text-[#4B463E] dark:border-[#2B3B4E] dark:bg-[#162436] dark:text-[#B4C0CE]",
  },
  EnCurso: {
    label: "En curso",
    className:
      "border-[#264363]/40 bg-[#EAF1FF] text-[#142334] dark:border-[#D4E4FB]/30 dark:bg-[#1E2F45] dark:text-[#D4E4FB]",
  },
  Completado: {
    label: "Completado",
    className:
      "border-[#1F6E43]/40 bg-[#1F6E43]/15 text-[#1F6E43] dark:border-[#3DA86E]/40 dark:bg-[#1F6E43]/25 dark:text-[#7CE0A6]",
  },
  Reprogramado: {
    label: "Reprogramado",
    className:
      "border-[#B4885D]/50 bg-[#FFEEE0] text-[#472A06] dark:border-[#EEBD8E]/40 dark:bg-[#332414] dark:text-[#FFDCBD]",
  },
  Cancelado: {
    label: "Cancelado",
    className:
      "border-[#BA1A1A]/40 bg-[#FFDAD6] text-[#410002] dark:border-[#FFB4AB]/40 dark:bg-[#93000A]/40 dark:text-[#FFB4AB]",
  },
};

export function getMondayIso(date = new Date()): string {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay();
  const diff = (day === 0 ? -6 : 1) - day;
  d.setDate(d.getDate() + diff);
  return toIsoDate(d);
}

export function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getWeekDays(semanaInicioIso: string): {
  fecha: string;
  diaKey: DiaSemana;
  label: string;
  short: string;
  dayNumber: string;
}[] {
  const keys: DiaSemana[] = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];
  return keys.map((diaKey, idx) => {
    const fecha = addDaysIso(semanaInicioIso, idx);
    const meta = DIAS_ORDEN[idx];
    const dayNumber = fecha.split("-")[2];
    return {
      fecha,
      diaKey,
      label: meta.label,
      short: meta.short,
      dayNumber,
    };
  });
}

export function formatRangoSemana(inicioIso: string, finIso: string): string {
  const formatShort = (iso: string) => {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "short",
    });
  };
  return `${formatShort(inicioIso)} – ${formatShort(finIso)}`;
}
