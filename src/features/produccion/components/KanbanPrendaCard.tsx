import {
  Check,
  Clock,
  GripVertical,
  Loader2,
  MoreVertical,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
} from "lucide-react";
import { Link } from "react-router-dom";

import { GarmentIcon } from "@/components/shared/GarmentIcon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  PrendaKanbanCardResponse,
  TareaProduccionResponse,
} from "../types/produccion.interface";
import { ESTADO_TAREA_BADGE, formatMinutos } from "./ProduccionHelpers";

interface KanbanPrendaCardProps {
  card: PrendaKanbanCardResponse;
  busyKey: string | null;
  canOmitir: boolean;
  isDragging?: boolean;
  onDragStart?: (card: PrendaKanbanCardResponse) => void;
  onDragEnd?: () => void;
  onIniciar: (tarea: TareaProduccionResponse) => void;
  onPausar: (tarea: TareaProduccionResponse) => void;
  onCompletar: (tarea: TareaProduccionResponse) => void;
  onOmitir: (card: PrendaKanbanCardResponse, tarea: TareaProduccionResponse) => void;
  onVerSesiones: (
    card: PrendaKanbanCardResponse,
    tarea: TareaProduccionResponse
  ) => void;
  onNuevoCicloAjustes: (prendaId: string) => void;
}

export function KanbanPrendaCard({
  card,
  busyKey,
  canOmitir,
  isDragging = false,
  onDragStart,
  onDragEnd,
  onIniciar,
  onPausar,
  onCompletar,
  onOmitir,
  onVerSesiones,
  onNuevoCicloAjustes,
}: KanbanPrendaCardProps) {
  const tarea = card.tareaActual;
  const estadoBadge = tarea
    ? ESTADO_TAREA_BADGE[tarea.estado]
    : ESTADO_TAREA_BADGE.Completada;

  const isTerminada = card.etapaKanban === "Terminado";
  const isPausada = tarea?.estado === "Pausada";
  const hasOpenAjuste = card.tareas.some(
    (t) =>
      t.actividad === "Ajustes" &&
      (t.estado === "Disponible" ||
        t.estado === "Pausada" ||
        t.estado === "EnProgreso")
  );
  const canAjustar =
    !hasOpenAjuste && (isTerminada || card.etapaKanban === "RevisionFinal");

  const nombrePrendaLimpio = card.nombrePrenda
    .replace(/\s*\((hombre|mujer|unisex)\)\s*$/i, "")
    .trim();
  const mismoDestinatario =
    card.clienteNombre.trim().toLowerCase() ===
    card.nombreDestinatario.trim().toLowerCase();

  return (
    <article
      draggable
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", card.prendaId);
        onDragStart?.(card);
      }}
      onDragEnd={() => onDragEnd?.()}
      className={`animate-atelier-enter flex cursor-grab flex-col gap-2.5 rounded-2xl border border-[#CDC6BA]/70 p-3.5 shadow-[0_10px_24px_-16px_rgba(20,35,52,0.12)] transition-all duration-200 hover:border-[#B4885D]/60 active:cursor-grabbing dark:border-[#2B3B4E] ${
        isPausada
          ? "bg-[#F5EDE1]/70 opacity-70 hover:opacity-95 dark:bg-[#0D1623]/80"
          : "bg-white dark:bg-[#111C2B]"
      } ${isDragging ? "scale-[0.98] opacity-50" : ""}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1">
          <GripVertical
            aria-hidden="true"
            className="h-3.5 w-3.5 shrink-0 text-[#4B463E]/50 dark:text-[#B4C0CE]/50"
          />
          <Link
            to={`/pedidos/${card.pedidoId}`}
            className="truncate text-xs font-semibold uppercase tracking-[0.06em] tabular-nums text-[#7C5730] hover:underline dark:text-[#EEBD8E]"
          >
            {card.correlativo}
          </Link>
        </div>
        <Badge variant="outline" className={`shrink-0 ${estadoBadge.className}`}>
          {estadoBadge.label}
        </Badge>
      </div>

      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#F5EDE1] text-[#7C5730] dark:bg-[#162436] dark:text-[#EEBD8E]">
          <GarmentIcon codigoOrNombre={card.nombrePrenda} className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold leading-tight text-[#1E1B14] dark:text-[#EDF2F7]">
            {nombrePrendaLimpio}
            {tarea && tarea.ciclo > 1 ? ` · Ciclo ${tarea.ciclo}` : ""}
          </p>
          <p className="truncate text-xs text-[#4B463E] dark:text-[#B4C0CE]">
            {mismoDestinatario
              ? card.clienteNombre
              : `${card.clienteNombre} · Para ${card.nombreDestinatario}`}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-[#CDC6BA]/40 pt-2 text-xs tabular-nums text-[#4B463E] dark:border-[#2B3B4E]/50 dark:text-[#B4C0CE]">
        <span>
          Entrega: {new Date(card.fechaPrometida).toLocaleDateString()}
        </span>
        {tarea ? (
          <button
            type="button"
            onClick={() => onVerSesiones(card, tarea)}
            title="Ver sesiones de trabajo"
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium text-[#1E1B14] transition-colors hover:bg-[#F5EDE1] dark:text-[#EDF2F7] dark:hover:bg-[#162436]"
          >
            <Clock className="h-3.5 w-3.5 text-[#7C5730] dark:text-[#EEBD8E]" />
            {formatMinutos(card.minutosTotalesPrenda)}
          </button>
        ) : (
          <span className="inline-flex items-center gap-1 font-medium text-[#1E1B14] dark:text-[#EDF2F7]">
            <Clock className="h-3.5 w-3.5 text-[#7C5730] dark:text-[#EEBD8E]" />
            {formatMinutos(card.minutosTotalesPrenda)}
          </span>
        )}
      </div>

      <div className="flex w-full items-center gap-1.5">
        {tarea && !isTerminada && (
          <>
            {tarea.tieneSesionActiva ? (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={busyKey === `pausar-${tarea.id}`}
                onClick={() => onPausar(tarea)}
                className="h-8 min-w-0 flex-1 gap-1 px-2 text-xs"
              >
                {busyKey === `pausar-${tarea.id}` ? (
                  <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
                ) : (
                  <Pause className="h-3.5 w-3.5 shrink-0" />
                )}
                <span className="truncate">Pausar</span>
              </Button>
            ) : (
              (tarea.estado === "Disponible" || tarea.estado === "Pausada") && (
                <Button
                  type="button"
                  size="sm"
                  disabled={busyKey === `iniciar-${tarea.id}`}
                  onClick={() => onIniciar(tarea)}
                  className="h-8 min-w-0 flex-1 gap-1 px-2 text-xs"
                >
                  {busyKey === `iniciar-${tarea.id}` ? (
                    <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
                  ) : (
                    <Play className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span className="truncate">
                    {isPausada ? "Reanudar" : "Iniciar"}
                  </span>
                </Button>
              )
            )}

            {(tarea.tieneSesionActiva ||
              tarea.estado === "Disponible" ||
              tarea.estado === "Pausada") && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={busyKey === `completar-${tarea.id}`}
                onClick={() => onCompletar(tarea)}
                className="h-8 min-w-0 flex-1 gap-1 px-2 text-xs"
              >
                {busyKey === `completar-${tarea.id}` ? (
                  <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
                ) : (
                  <Check className="h-3.5 w-3.5 shrink-0" />
                )}
                <span className="truncate">Completar</span>
              </Button>
            )}

            {((canOmitir && tarea.estado !== "Bloqueada") || canAjustar) && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label="Más acciones de la prenda"
                    className="h-8 w-8 shrink-0 text-[#4B463E] dark:text-[#B4C0CE]"
                  >
                    <MoreVertical className="h-3.5 w-3.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44">
                  {canOmitir && tarea.estado !== "Bloqueada" && (
                    <DropdownMenuItem onClick={() => onOmitir(card, tarea)}>
                      <SkipForward className="mr-2 h-3.5 w-3.5" />
                      Omitir etapa
                    </DropdownMenuItem>
                  )}
                  {canAjustar && (
                    <DropdownMenuItem
                      disabled={busyKey === `ajuste-${card.prendaId}`}
                      onClick={() => onNuevoCicloAjustes(card.prendaId)}
                    >
                      {busyKey === `ajuste-${card.prendaId}` ? (
                        <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <RotateCcw className="mr-2 h-3.5 w-3.5 text-[#7C5730] dark:text-[#EEBD8E]" />
                      )}
                      Nuevo ajuste
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </>
        )}

        {isTerminada && canAjustar && (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={busyKey === `ajuste-${card.prendaId}`}
            onClick={() => onNuevoCicloAjustes(card.prendaId)}
            title="Abrir nuevo ciclo de ajustes"
            className="h-8 w-full justify-center gap-1.5 px-2 text-xs text-[#7C5730] dark:text-[#EEBD8E]"
          >
            {busyKey === `ajuste-${card.prendaId}` ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RotateCcw className="h-3.5 w-3.5" />
            )}
            Nuevo ajuste
          </Button>
        )}
      </div>
    </article>
  );
}
