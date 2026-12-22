import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Flag,
  GripVertical,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ACTIVIDAD_LABELS, formatMinutos } from "@/features/produccion/components/ProduccionHelpers";
import { ActividadProduccion } from "@/features/produccion/types/produccion.interface";
import {
  BloquePlanificadoResponse,
  ConfiguracionPlanificacionResponse,
  PlanProduccionDetalleResponse,
} from "../types/planificacion.interface";
import {
  ACTIVIDADES_ORDEN,
  getWeekDays,
  toIsoDate,
} from "./PlanificacionHelpers";

const STAGE_ACCENT: Record<ActividadProduccion, string> = {
  Corte: "border-l-[#B4885D] dark:border-l-[#EEBD8E]",
  Costura: "border-l-[#254D70] dark:border-l-[#6EA8E5]",
  Prueba: "border-l-[#1F6E43] dark:border-l-[#5BD18F]",
  Ajustes: "border-l-[#D97706] dark:border-l-[#FBBF24]",
  RevisionFinal: "border-l-[#64748B] dark:border-l-[#94A3B8]",
};

interface PlanCalendarioViewProps {
  plan: PlanProduccionDetalleResponse;
  config: ConfiguracionPlanificacionResponse | null;
  onSelectBloque: (bloque: BloquePlanificadoResponse) => void;
  onMoveBloque: (
    bloque: BloquePlanificadoResponse,
    targetFecha: string
  ) => Promise<void>;
}

export function PlanCalendarioView({
  plan,
  config,
  onSelectBloque,
  onMoveBloque,
}: PlanCalendarioViewProps) {
  const weekDays = useMemo(
    () => getWeekDays(plan.semanaInicio),
    [plan.semanaInicio]
  );
  const todayIso = useMemo(() => toIsoDate(new Date()), []);

  const [etapaFiltro, setEtapaFiltro] = useState<ActividadProduccion | "ALL">(
    "ALL"
  );
  const [mobileDay, setMobileDay] = useState<string>(() => {
    const todayInWeek = weekDays.find((d) => d.fecha === todayIso);
    return todayInWeek ? todayInWeek.fecha : weekDays[0]?.fecha ?? "";
  });
  const [draggingBloque, setDraggingBloque] =
    useState<BloquePlanificadoResponse | null>(null);
  const [dragOverFecha, setDragOverFecha] = useState<string | null>(null);

  const canDrag = plan.estado !== "Cerrado";

  const disponibilidadLookup = useMemo(() => {
    const map = new Map<string, { activa: boolean; minutos: number }>();
    if (!config) return map;
    for (const d of config.disponibilidades) {
      map.set(`${d.actividad}|${d.diaSemana}`, {
        activa: d.activa,
        minutos: d.minutosDisponibles,
      });
    }
    return map;
  }, [config]);

  const capacidadPorDia = useMemo(() => {
    const map: Record<string, number> = {};
    if (!config) return map;
    for (const d of config.disponibilidades) {
      if (d.activa) {
        map[d.diaSemana] = (map[d.diaSemana] ?? 0) + d.minutosDisponibles;
      }
    }
    return map;
  }, [config]);

  const entregasPorFecha = useMemo(() => {
    const map: Record<string, string[]> = {};
    const seen = new Set<string>();
    for (const p of plan.prendas) {
      const iso = p.fechaPrometida.slice(0, 10);
      const key = `${iso}|${p.correlativo}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (!map[iso]) map[iso] = [];
      map[iso].push(p.correlativo);
    }
    return map;
  }, [plan.prendas]);

  const fechaPrometidaPorPrenda = useMemo(() => {
    const map: Record<string, string> = {};
    for (const p of plan.prendas) {
      map[p.pedidoPrendaId] = p.fechaPrometida.slice(0, 10);
    }
    return map;
  }, [plan.prendas]);

  const bloquesFiltrados = useMemo(() => {
    if (etapaFiltro === "ALL") return plan.bloques;
    return plan.bloques.filter((b) => b.actividad === etapaFiltro);
  }, [plan.bloques, etapaFiltro]);

  const renderDayColumn = (
    day: (typeof weekDays)[number],
    isMobileSingle = false
  ) => {
    const bloquesDia = bloquesFiltrados.filter((b) => b.fecha === day.fecha);
    const totalMinDia = plan.bloques
      .filter((b) => b.fecha === day.fecha && b.estado !== "Cancelado")
      .reduce((acc, b) => acc + b.minutosPlanificados, 0);
    const capMinDia = capacidadPorDia[day.diaKey] ?? 0;
    const pct =
      capMinDia > 0
        ? Math.min(100, Math.round((totalMinDia / capMinDia) * 100))
        : 0;
    const isOver = capMinDia > 0 && totalMinDia > capMinDia;
    const isToday = day.fecha === todayIso;
    const entregas = entregasPorFecha[day.fecha] ?? [];
    const isDropHovered = canDrag && dragOverFecha === day.fecha;

    return (
      <div
        key={day.fecha}
        onDragOver={
          canDrag
            ? (e) => {
                if (!draggingBloque) return;
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";
                if (dragOverFecha !== day.fecha) setDragOverFecha(day.fecha);
              }
            : undefined
        }
        onDragLeave={
          canDrag
            ? () => {
                if (dragOverFecha === day.fecha) setDragOverFecha(null);
              }
            : undefined
        }
        onDrop={
          canDrag
            ? (e) => {
                e.preventDefault();
                const moved = draggingBloque;
                setDraggingBloque(null);
                setDragOverFecha(null);
                if (moved && moved.fecha !== day.fecha) {
                  void onMoveBloque(moved, day.fecha);
                }
              }
            : undefined
        }
        className={`flex flex-col rounded-2xl border bg-white p-3 transition-colors dark:bg-[#111C2B] ${
          isMobileSingle ? "min-h-[280px]" : "min-h-[340px]"
        } ${
          isDropHovered
            ? "border-[#254D70] bg-[#EAF1FF]/40 ring-1 ring-[#254D70]/30 dark:border-[#EEBD8E] dark:bg-[#1E2F45]/50"
            : isToday
              ? "border-[#254D70]/50 dark:border-[#EEBD8E]/40"
              : "border-[#CDC6BA]/60 dark:border-[#2B3B4E]/60"
        }`}
      >
        {/* Cabecera minimalista del día */}
        <div className="space-y-2 border-b border-[#CDC6BA]/40 pb-2.5 dark:border-[#2B3B4E]/40">
          <div className="flex items-center justify-between gap-1">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-medium uppercase tracking-[0.06em] text-[#4B463E] dark:text-[#B4C0CE]">
                {day.short}
              </span>
              <span
                className={`flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-xs font-semibold tabular-nums ${
                  isToday
                    ? "bg-[#142334] text-white dark:bg-[#EEBD8E] dark:text-[#142334]"
                    : "text-[#1E1B14] dark:text-[#EDF2F7]"
                }`}
              >
                {day.dayNumber}
              </span>
            </div>
            <span
              className={`text-[11px] font-medium tabular-nums ${
                isOver
                  ? "text-[#BA1A1A] dark:text-[#FFB4AB]"
                  : "text-[#4B463E] dark:text-[#B4C0CE]"
              }`}
            >
              {totalMinDia}m{capMinDia > 0 ? ` / ${capMinDia}m` : ""}
            </span>
          </div>

          {capMinDia > 0 && (
            <Progress
              value={pct}
              className={`h-1 ${isOver ? "[&>div]:bg-[#BA1A1A]" : ""}`}
            />
          )}

          {entregas.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-0.5">
              {entregas.map((corr) => (
                <Badge
                  key={corr}
                  variant="outline"
                  className="h-5 gap-1 border-[#B4885D]/50 bg-[#FFEEE0]/80 px-1.5 text-[10px] tabular-nums text-[#7C5730] dark:border-[#EEBD8E]/40 dark:bg-[#332414] dark:text-[#FFDCBD]"
                >
                  <Flag className="h-2.5 w-2.5" />
                  {corr}
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* Eventos / Bloques del día */}
        <div className="flex flex-1 flex-col gap-2 pt-2.5">
          {bloquesDia.length === 0 ? (
            <div className="flex flex-1 items-center justify-center text-center text-[11px] text-muted-foreground/70">
              Sin bloques
            </div>
          ) : (
            bloquesDia.map((b) => {
              const disp = disponibilidadLookup.get(`${b.actividad}|${day.diaKey}`);
              const etapaInactiva = disp ? !disp.activa : false;
              const fechaLimite = fechaPrometidaPorPrenda[b.pedidoPrendaId];
              const fueraDeFecha = Boolean(fechaLimite && b.fecha > fechaLimite);
              const hasWarning = etapaInactiva || fueraDeFecha;
              const isDone = b.estado === "Completado";
              const isCanceled = b.estado === "Cancelado";

              return (
                <button
                  key={b.id}
                  type="button"
                  draggable={canDrag}
                  onDragStart={(e) => {
                    e.dataTransfer.effectAllowed = "move";
                    e.dataTransfer.setData("text/plain", b.id);
                    setDraggingBloque(b);
                  }}
                  onDragEnd={() => {
                    setDraggingBloque(null);
                    setDragOverFecha(null);
                  }}
                  onClick={() => onSelectBloque(b)}
                  title={`${b.clienteNombre}${b.notas ? ` · ${b.notas}` : ""}`}
                  className={`group flex w-full flex-col gap-1 rounded-lg border border-[#CDC6BA]/60 border-l-[3px] bg-[#FBF3E6]/50 px-2.5 py-2 text-left transition-all hover:border-[#254D70]/50 hover:bg-white dark:border-[#2B3B4E]/70 dark:bg-[#162436]/70 dark:hover:border-[#EEBD8E]/50 dark:hover:bg-[#162436] ${
                    STAGE_ACCENT[b.actividad]
                  } ${canDrag ? "cursor-grab active:cursor-grabbing" : ""} ${
                    isCanceled ? "opacity-50 line-through" : isDone ? "opacity-75" : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-xs font-semibold text-[#1E1B14] dark:text-[#EDF2F7]">
                      {ACTIVIDAD_LABELS[b.actividad]} · {b.nombrePrenda}
                    </span>
                    <div className="flex shrink-0 items-center gap-1">
                      {isDone && (
                        <CheckCircle2
                          aria-label="Completado"
                          className="h-3.5 w-3.5 text-[#1F6E43] dark:text-[#7CE0A6]"
                        />
                      )}
                      {hasWarning && !isDone && !isCanceled && (
                        <AlertTriangle
                          aria-label={
                            fueraDeFecha
                              ? "Programado después de la fecha prometida"
                              : "Actividad no habilitada este día"
                          }
                          className="h-3.5 w-3.5 text-[#D97706] dark:text-[#FBBF24]"
                        />
                      )}
                      {canDrag && (
                        <GripVertical className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-50" />
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-1 text-[11px] tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
                    <span className="truncate">{b.correlativo}</span>
                    <span className="shrink-0 font-medium">
                      {formatMinutos(b.minutosPlanificados)}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Filtro minimalista por etapa */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            variant={etapaFiltro === "ALL" ? "default" : "outline"}
            onClick={() => setEtapaFiltro("ALL")}
            className="h-8 rounded-full px-3 text-xs"
          >
            Todas
          </Button>
          {ACTIVIDADES_ORDEN.map((act) => (
            <Button
              key={act}
              type="button"
              size="sm"
              variant={etapaFiltro === act ? "default" : "outline"}
              onClick={() => setEtapaFiltro(act)}
              className="h-8 rounded-full px-3 text-xs"
            >
              {ACTIVIDAD_LABELS[act]}
            </Button>
          ))}
        </div>

        {canDrag && (
          <p className="hidden text-xs text-[#4B463E] dark:text-[#B4C0CE] lg:block">
            Arrastra bloques entre días o haz clic para ajustar.
          </p>
        )}
      </div>

      {/* Móvil: selector de día + columna única */}
      <div className="space-y-3 md:hidden">
        <div className="grid grid-cols-7 gap-1 rounded-xl border border-[#CDC6BA]/60 bg-white p-1 dark:border-[#2B3B4E]/60 dark:bg-[#111C2B]">
          {weekDays.map((day) => {
            const active = mobileDay === day.fecha;
            const count = bloquesFiltrados.filter(
              (b) => b.fecha === day.fecha
            ).length;
            return (
              <button
                key={day.fecha}
                type="button"
                onClick={() => setMobileDay(day.fecha)}
                className={`flex flex-col items-center rounded-lg py-1.5 text-center transition-colors ${
                  active
                    ? "bg-[#142334] text-white dark:bg-[#264363]"
                    : "text-[#4B463E] hover:bg-[#F5EDE1]/70 dark:text-[#B4C0CE] dark:hover:bg-[#162436]"
                }`}
              >
                <span className="text-[10px] uppercase">{day.short}</span>
                <span className="text-xs font-semibold tabular-nums">
                  {day.dayNumber}
                </span>
                {count > 0 && (
                  <span
                    className={`mt-0.5 h-1 w-1 rounded-full ${
                      active ? "bg-[#EEBD8E]" : "bg-[#B4885D]"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {weekDays
          .filter((d) => d.fecha === mobileDay)
          .map((d) => renderDayColumn(d, true))}
      </div>

      {/* Tablet / Escritorio: grilla semanal estilo Google Calendar */}
      <div className="hidden overflow-x-auto pb-1 md:block">
        <div className="grid min-w-[920px] grid-cols-7 gap-3">
          {weekDays.map((day) => renderDayColumn(day, false))}
        </div>
      </div>
    </div>
  );
}
