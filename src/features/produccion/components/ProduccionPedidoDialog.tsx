import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Check,
  Clock,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Scissors,
  SkipForward,
} from "lucide-react";

import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { GarmentIcon } from "@/components/shared/GarmentIcon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PERMISSIONS } from "@/constants/permissions";
import { PedidoPrendaResponse } from "@/features/pedidos/types/pedidos.interface";
import { useSessionStore } from "@/store/session.store";
import { getApiErrorMessage } from "@/utils/apiError";
import {
  abrirNuevoCicloAjustesService,
  completarTareaService,
  finalizarSesionService,
  iniciarSesionTareaService,
  listTareasByPedidoService,
} from "../services/produccion.services";
import { TareaProduccionResponse } from "../types/produccion.interface";
import { OmitirTareaDialog } from "./OmitirTareaDialog";
import {
  ACTIVIDAD_LABELS,
  ESTADO_TAREA_BADGE,
  formatMinutos,
} from "./ProduccionHelpers";
import { SesionesTareaDialog } from "./SesionesTareaDialog";

interface ProduccionPedidoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pedidoId: string;
  correlativo: string;
  prendas: PedidoPrendaResponse[];
  onUpdated: () => Promise<void> | void;
}

export function ProduccionPedidoDialog({
  open,
  onOpenChange,
  pedidoId,
  correlativo,
  prendas,
  onUpdated,
}: ProduccionPedidoDialogProps) {
  const canOmitir = useSessionStore((state) =>
    state.hasPermission(PERMISSIONS.ACTIVIDADES_OMITIR)
  );

  const [tareas, setTareas] = useState<TareaProduccionResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const [omitirTarea, setOmitirTarea] =
    useState<TareaProduccionResponse | null>(null);
  const [sesionesTareaId, setSesionesTareaId] = useState<string | null>(null);
  const [selectedPrendaId, setSelectedPrendaId] = useState<string>(
    prendas[0]?.id ?? ""
  );

  useEffect(() => {
    if (prendas.length > 0 && !prendas.some((p) => p.id === selectedPrendaId)) {
      setSelectedPrendaId(prendas[0].id);
    }
  }, [prendas, selectedPrendaId]);

  const cargarTareas = useCallback(async () => {
    try {
      setIsLoading(true);
      setErrorMsg("");
      const { data } = await listTareasByPedidoService(pedidoId);
      setTareas(data);
    } catch (error) {
      setErrorMsg(
        getApiErrorMessage(
          error,
          "No fue posible cargar las tareas de producción."
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, [pedidoId]);

  useEffect(() => {
    if (open) {
      void cargarTareas();
    }
  }, [open, cargarTareas]);

  const runAction = async (key: string, fn: () => Promise<unknown>) => {
    try {
      setBusyKey(key);
      setErrorMsg("");
      await fn();
      await cargarTareas();
      await onUpdated();
    } catch (error) {
      setErrorMsg(
        getApiErrorMessage(error, "No fue posible actualizar la tarea.")
      );
    } finally {
      setBusyKey(null);
    }
  };

  const sesionDialogTarea = useMemo(
    () => tareas.find((t) => t.id === sesionesTareaId) ?? null,
    [tareas, sesionesTareaId]
  );

  const selectedPrenda =
    prendas.find((p) => p.id === selectedPrendaId) ?? prendas[0] ?? null;
  const selectedPrendaIdx = selectedPrenda
    ? prendas.findIndex((p) => p.id === selectedPrenda.id)
    : 0;

  const tareasPrendaSeleccionada = useMemo(() => {
    if (!selectedPrenda) return [];
    return tareas
      .filter((t) => t.pedidoPrendaId === selectedPrenda.id)
      .sort((a, b) => a.orden - b.orden || a.ciclo - b.ciclo);
  }, [tareas, selectedPrenda]);

  const totalMinSeleccionada = useMemo(
    () =>
      tareasPrendaSeleccionada.reduce(
        (acc, t) => acc + t.minutosEfectivosTotales,
        0
      ),
    [tareasPrendaSeleccionada]
  );

  const canAbrirAjusteSeleccionada = useMemo(() => {
    if (tareasPrendaSeleccionada.length === 0) return false;
    const hasOpenAjuste = tareasPrendaSeleccionada.some(
      (t) =>
        t.actividad === "Ajustes" &&
        (t.estado === "Disponible" ||
          t.estado === "Pausada" ||
          t.estado === "EnProgreso")
    );
    if (hasOpenAjuste) return false;

    const baseCerrada = tareasPrendaSeleccionada.every(
      (t) =>
        (t.actividad !== "Corte" && t.actividad !== "Costura") ||
        t.estado === "Completada" ||
        t.estado === "NoRequerida"
    );
    if (!baseCerrada) return false;

    return tareasPrendaSeleccionada.some(
      (t) =>
        (t.actividad === "RevisionFinal" && t.estado !== "Bloqueada") ||
        tareasPrendaSeleccionada.every(
          (x) => x.estado === "Completada" || x.estado === "NoRequerida"
        )
    );
  }, [tareasPrendaSeleccionada]);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="flex max-h-[88vh] flex-col gap-0 overflow-hidden p-0 pb-5 sm:max-w-3xl">
          <DialogHeader className="shrink-0 px-6 pt-6 pb-3">
            <DialogTitle className="flex items-center gap-2 font-['Crimson_Pro',serif] text-2xl">
              <Scissors className="h-5 w-5 text-[#7C5730] dark:text-[#EEBD8E]" />
              Producción del pedido
            </DialogTitle>
            <DialogDescription>
              {correlativo} · Flujo fijo de actividades y sesiones de trabajo por
              prenda.
            </DialogDescription>
          </DialogHeader>

          {selectedPrenda && tareas.length > 0 && (
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-y border-[#CDC6BA]/50 px-6 py-3 dark:border-[#2B3B4E]/50">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F5EDE1] text-[#7C5730] dark:bg-[#162436] dark:text-[#EEBD8E]">
                  <GarmentIcon
                    codigoOrNombre={selectedPrenda.nombreTipoPrendaSnapshot}
                    className="h-4 w-4"
                  />
                </span>
                {prendas.length > 1 ? (
                  <Select
                    value={selectedPrenda.id}
                    onValueChange={setSelectedPrendaId}
                  >
                    <SelectTrigger className="h-9 min-w-[220px] max-w-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {prendas.map((p, idx) => (
                        <SelectItem key={p.id} value={p.id}>
                          #{idx + 1} · {p.nombreTipoPrendaSnapshot} ·{" "}
                          {p.nombreDestinatarioSnapshot}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#1E1B14] dark:text-[#EDF2F7]">
                      #{selectedPrendaIdx + 1} ·{" "}
                      {selectedPrenda.nombreTipoPrendaSnapshot}
                    </p>
                    <p className="truncate text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                      {selectedPrenda.nombreDestinatarioSnapshot}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Badge variant="outline" className="tabular-nums">
                  {formatMinutos(totalMinSeleccionada)}
                </Badge>
                {canAbrirAjusteSeleccionada && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={busyKey === `ajuste-${selectedPrenda.id}`}
                    onClick={() =>
                      void runAction(`ajuste-${selectedPrenda.id}`, () =>
                        abrirNuevoCicloAjustesService(selectedPrenda.id)
                      )
                    }
                    className="h-8 gap-1 text-xs"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Nuevo ajuste
                  </Button>
                )}
              </div>
            </div>
          )}

          <div className="flex-1 space-y-4 overflow-y-auto px-6 pt-3 pb-2">
            {errorMsg && <ErrorBanner message={errorMsg} />}

            {isLoading && tareas.length === 0 ? (
              <div className="flex items-center justify-center gap-2 py-8 text-sm text-[#4B463E] dark:text-[#B4C0CE]">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Cargando flujo de producción...</span>
              </div>
            ) : tareas.length === 0 ? (
              <EmptyState
                icon={Scissors}
                title="Sin tareas generadas"
                description="Habilita el pedido a producción desde el resumen de pago para generar su flujo de trabajo."
              />
            ) : (
              <div className="animate-atelier-stagger space-y-2">
                {tareasPrendaSeleccionada.map((t) => {
                          const badge = ESTADO_TAREA_BADGE[t.estado];
                          const isClosed =
                            t.estado === "Completada" ||
                            t.estado === "NoRequerida";

                          return (
                            <div
                              key={t.id}
                              className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#CDC6BA]/50 px-3 py-2.5 text-sm transition-opacity dark:border-[#2B3B4E]/60 ${
                                t.estado === "Pausada"
                                  ? "bg-[#EFE7DB]/60 opacity-70 dark:bg-[#0D1623]/70"
                                  : "bg-[#FBF3E6]/40 dark:bg-[#162436]/50"
                              }`}
                            >
                              <div className="space-y-0.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-medium text-[#1E1B14] dark:text-[#EDF2F7]">
                                    {ACTIVIDAD_LABELS[t.actividad]}
                                    {t.ciclo > 1 ? ` (Ciclo ${t.ciclo})` : ""}
                                  </span>
                                  <Badge
                                    variant="outline"
                                    className={badge.className}
                                  >
                                    {badge.label}
                                  </Badge>
                                  <span className="text-xs tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
                                    {formatMinutos(t.minutosEfectivosTotales)}
                                  </span>
                                </div>
                                {t.motivoOmision && (
                                  <p className="text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                                    Motivo: {t.motivoOmision}
                                  </p>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5">
                                {t.tieneSesionActiva && t.sesionActiva ? (
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="secondary"
                                    disabled={busyKey === `pausar-${t.id}`}
                                    onClick={() =>
                                      void runAction(`pausar-${t.id}`, () =>
                                        finalizarSesionService(
                                          t.sesionActiva!.id
                                        )
                                      )
                                    }
                                    className="h-8 gap-1 px-2.5 text-xs"
                                  >
                                    <Pause className="h-3.5 w-3.5" />
                                    Pausar
                                  </Button>
                                ) : (
                                  (t.estado === "Disponible" ||
                                    t.estado === "Pausada") && (
                                    <Button
                                      type="button"
                                      size="sm"
                                      disabled={busyKey === `iniciar-${t.id}`}
                                      onClick={() =>
                                        void runAction(`iniciar-${t.id}`, () =>
                                          iniciarSesionTareaService(t.id)
                                        )
                                      }
                                      className="h-8 gap-1 px-2.5 text-xs"
                                    >
                                      <Play className="h-3.5 w-3.5" />
                                      {t.estado === "Pausada"
                                        ? "Reanudar"
                                        : "Iniciar"}
                                    </Button>
                                  )
                                )}

                                {(t.tieneSesionActiva ||
                                  t.estado === "Disponible" ||
                                  t.estado === "Pausada") && (
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    disabled={busyKey === `completar-${t.id}`}
                                    onClick={() =>
                                      void runAction(
                                        `completar-${t.id}`,
                                        () => completarTareaService(t.id)
                                      )
                                    }
                                    className="h-8 gap-1 px-2.5 text-xs"
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                    Completar
                                  </Button>
                                )}

                                {canOmitir &&
                                  !isClosed &&
                                  t.estado !== "Bloqueada" && (
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => setOmitirTarea(t)}
                                      className="h-8 gap-1 px-2 text-xs"
                                    >
                                      <SkipForward className="h-3.5 w-3.5" />
                                      Omitir
                                    </Button>
                                  )}

                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setSesionesTareaId(t.id)}
                                  className="h-8 gap-1 px-2 text-xs"
                                >
                                  <Clock className="h-3.5 w-3.5" />
                                  ({t.sesiones.length})
                                </Button>
                              </div>
                            </div>
                          );
                        })}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <OmitirTareaDialog
        open={Boolean(omitirTarea)}
        onOpenChange={(isOpen) => {
          if (!isOpen) setOmitirTarea(null);
        }}
        tarea={omitirTarea}
        contextoLabel={correlativo}
        onCompleted={async () => {
          await cargarTareas();
          await onUpdated();
        }}
      />

      <SesionesTareaDialog
        open={Boolean(sesionesTareaId)}
        onOpenChange={(isOpen) => {
          if (!isOpen) setSesionesTareaId(null);
        }}
        tarea={sesionDialogTarea}
        contextoLabel={correlativo}
        onUpdated={async () => {
          await cargarTareas();
          await onUpdated();
        }}
      />
    </>
  );
}
