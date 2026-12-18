import {
  ClipboardCheck,
  type LucideIcon,
  PackageCheck,
  RotateCcw,
  Ruler,
  Scissors,
  Shirt,
} from "lucide-react";

import {
  ActividadProduccion,
  EstadoTareaProduccion,
  EtapaKanban,
} from "../types/produccion.interface";

export const KANBAN_COLUMNS: {
  key: EtapaKanban;
  label: string;
  subtitle: string;
  icon: LucideIcon;
  emptyHint: string;
}[] = [
  {
    key: "Corte",
    label: "Corte",
    subtitle: "Trazo y corte",
    icon: Scissors,
    emptyHint: "Las prendas habilitadas iniciarán aquí.",
  },
  {
    key: "Costura",
    label: "Costura",
    subtitle: "Ensamble base",
    icon: Shirt,
    emptyHint: "Completa Corte para avanzar a costura.",
  },
  {
    key: "Prueba",
    label: "Prueba",
    subtitle: "Entalle con cliente",
    icon: Ruler,
    emptyHint: "Sin pruebas pendientes por ahora.",
  },
  {
    key: "Ajustes",
    label: "Ajustes",
    subtitle: "Retoques y entalle",
    icon: RotateCcw,
    emptyHint: "Sin retoques ni ajustes activos.",
  },
  {
    key: "RevisionFinal",
    label: "Revisión final",
    subtitle: "Planchado y control",
    icon: ClipboardCheck,
    emptyHint: "Sin prendas en control de calidad.",
  },
  {
    key: "Terminado",
    label: "Terminadas",
    subtitle: "Listas para entrega",
    icon: PackageCheck,
    emptyHint: "Las prendas terminadas aparecerán aquí.",
  },
];

export const ACTIVIDAD_LABELS: Record<ActividadProduccion, string> = {
  Corte: "Corte",
  Costura: "Costura",
  Prueba: "Prueba",
  Ajustes: "Ajustes",
  RevisionFinal: "Revisión final",
};

export const ESTADO_TAREA_BADGE: Record<
  EstadoTareaProduccion,
  { label: string; className: string }
> = {
  Bloqueada: {
    label: "Bloqueada",
    className:
      "border-[#CDC6BA] bg-[#EFE7DB] text-[#4B463E] dark:border-[#2B3B4E] dark:bg-[#162436] dark:text-[#B4C0CE]",
  },
  Disponible: {
    label: "Disponible",
    className:
      "border-[#254D70]/30 bg-[#254D70]/10 text-[#254D70] dark:border-[#EEBD8E]/40 dark:bg-[#1E2E42] dark:text-[#EDF2F7]",
  },
  EnProgreso: {
    label: "En progreso",
    className:
      "border-[#B4885D]/60 bg-[#FFEEE0] text-[#472A06] dark:border-[#EEBD8E]/50 dark:bg-[#332414] dark:text-[#FFDCBD]",
  },
  Pausada: {
    label: "Pausada",
    className:
      "border-[#B4885D]/40 bg-[#FBF3E6] text-[#7C5730] dark:border-[#2B3B4E] dark:bg-[#162436] dark:text-[#EEBD8E]",
  },
  Completada: {
    label: "Completada",
    className:
      "border-[#1F6E43]/40 bg-[#1F6E43]/10 text-[#1F6E43] dark:border-[#3DA86E]/40 dark:bg-[#1F6E43]/20 dark:text-[#7CE0A6]",
  },
  NoRequerida: {
    label: "Omitida",
    className:
      "border-[#74777D]/40 bg-[#EFE7DB] text-[#4B463E] dark:border-[#2B3B4E] dark:bg-[#1E2F45] dark:text-[#B4C0CE]",
  },
};

export function formatMinutos(minutos: number): string {
  if (minutos <= 0) return "0 min";
  const hrs = Math.floor(minutos / 60);
  const mins = minutos % 60;
  if (hrs === 0) return `${mins} min`;
  return mins === 0 ? `${hrs} h` : `${hrs} h ${mins} min`;
}
