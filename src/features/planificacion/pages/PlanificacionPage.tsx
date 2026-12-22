import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  Loader2,
  Pencil,
  RefreshCw,
  Scissors,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";

import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { GarmentIcon } from "@/components/shared/GarmentIcon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PERMISSIONS } from "@/constants/permissions";
import {
  ACTIVIDAD_LABELS,
  formatMinutos,
} from "@/features/produccion/components/ProduccionHelpers";
import { useSessionStore } from "@/store/session.store";
import { getApiErrorMessage } from "@/utils/apiError";
import { ConfiguracionCapacidadDialog } from "../components/ConfiguracionCapacidadDialog";
import {
  addDaysIso,
  ESTADO_BLOQUE_BADGE,
  formatRangoSemana,
  getMondayIso,
  getWeekDays,
} from "../components/PlanificacionHelpers";
import { PlanCalendarioView } from "../components/PlanCalendarioView";
import { PlanMetricasGrid } from "../components/PlanMetricasGrid";
import { ReprogramarBloqueDialog } from "../components/ReprogramarBloqueDialog";
import {
  cerrarPlanService,
  confirmarPlanService,
  generarPlanBorradorService,
  getConfiguracionPlanificacionService,
  getPlanByIdService,
  listPlanesService,
  reprogramarBloqueService,
} from "../services/planificacion.services";
import {
  BloquePlanificadoResponse,
  ConfiguracionPlanificacionResponse,
  PlanProduccionDetalleResponse,
  PlanProduccionResumenResponse,
} from "../types/planificacion.interface";

const PlanificacionPage = () => {
  const canConfirmar = useSessionStore((state) =>
    state.hasPermission(PERMISSIONS.PLANES_CONFIRMAR)
  );

  const [semanaInicio, setSemanaInicio] = useState<string>(() => getMondayIso());
  const [config, setConfig] = useState<ConfiguracionPlanificacionResponse | null>(
    null
  );
  const [planes, setPlanes] = useState<PlanProduccionResumenResponse[]>([]);
  const [planDetalle, setPlanDetalle] =
    useState<PlanProduccionDetalleResponse | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [activeTab, setActiveTab] = useState<"calendario" | "agenda" | "prendas">(
    "calendario"
  );

  const [showConfigDialog, setShowConfigDialog] = useState(false);
  const [bloqueEditTarget, setBloqueEditTarget] =
    useState<BloquePlanificadoResponse | null>(null);

  const cargarTodo = useCallback(
    async (targetSemana: string) => {
      try {
        setIsLoading(true);
        setErrorMsg("");
        const [configRes, planesRes] = await Promise.all([
          getConfiguracionPlanificacionService(),
          listPlanesService(),
        ]);
        setConfig(configRes.data);
        setPlanes(planesRes.data);

        const match = planesRes.data.find(
          (p) => p.semanaInicio === targetSemana
        );
        if (match) {
          const { data } = await getPlanByIdService(match.id);
          setPlanDetalle(data);
        } else {
          setPlanDetalle(null);
        }
      } catch (error) {
        setErrorMsg(
          getApiErrorMessage(
            error,
            "No fue posible cargar la planificación semanal."
          )
        );
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    void cargarTodo(semanaInicio);
  }, [semanaInicio, cargarTodo]);

  const weekDays = useMemo(() => getWeekDays(semanaInicio), [semanaInicio]);
  const semanaFin = useMemo(() => addDaysIso(semanaInicio, 6), [semanaInicio]);

  const disponibilidadPorDia = useMemo(() => {
    if (!config) return {};
    const map: Record<string, number> = {};
    for (const d of config.disponibilidades) {
      if (d.activa) {
        map[d.diaSemana] = (map[d.diaSemana] ?? 0) + d.minutosDisponibles;
      }
    }
    return map;
  }, [config]);

  const handleGenerarPropuesta = async () => {
    try {
      setBusyAction("generar");
      setErrorMsg("");
      const { data } = await generarPlanBorradorService({ semanaInicio });
      setPlanDetalle(data);
      const planesRes = await listPlanesService();
      setPlanes(planesRes.data);
    } catch (error) {
      setErrorMsg(
        getApiErrorMessage(
          error,
          "No fue posible generar la propuesta semanal."
        )
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleConfirmar = async () => {
    if (!planDetalle) return;
    try {
      setBusyAction("confirmar");
      setErrorMsg("");
      const { data } = await confirmarPlanService(planDetalle.id);
      setPlanDetalle(data);
      const planesRes = await listPlanesService();
      setPlanes(planesRes.data);
    } catch (error) {
      setErrorMsg(
        getApiErrorMessage(error, "No fue posible confirmar el plan semanal.")
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleCerrar = async () => {
    if (!planDetalle) return;
    try {
      setBusyAction("cerrar");
      setErrorMsg("");
      const { data } = await cerrarPlanService(planDetalle.id);
      setPlanDetalle(data);
      const planesRes = await listPlanesService();
      setPlanes(planesRes.data);
    } catch (error) {
      setErrorMsg(
        getApiErrorMessage(error, "No fue posible cerrar el plan semanal.")
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleMoveBloque = async (
    bloque: BloquePlanificadoResponse,
    targetFecha: string
  ) => {
    if (!planDetalle) return;
    try {
      setErrorMsg("");
      const { data } = await reprogramarBloqueService(planDetalle.id, bloque.id, {
        fecha: targetFecha,
        minutosPlanificados: bloque.minutosPlanificados,
        estado: bloque.estado === "Pendiente" ? "Reprogramado" : bloque.estado,
        notas: bloque.notas ?? null,
      });
      setPlanDetalle(data);
    } catch (error) {
      setErrorMsg(
        getApiErrorMessage(error, "No fue posible mover el bloque de día.")
      );
    }
  };

  return (
    <div className="animate-atelier-enter flex flex-col gap-6">
      {/* Cabecera */}
      <section className="flex flex-col justify-between gap-4 border-b border-[#CDC6BA]/60 pb-5 dark:border-[#2B3B4E]/50 lg:flex-row lg:items-end">
        <div>
          <div className="flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4 text-[#B4885D] dark:text-[#EEBD8E]" />
            <span className="text-xs font-medium uppercase tracking-[0.08em] text-[#7C5730] dark:text-[#EEBD8E]">
              Capacidad y agenda
            </span>
          </div>
          <h1 className="font-['Crimson_Pro',serif] text-[28px] font-semibold leading-tight tracking-tight text-[#254D70] dark:text-[#EDF2F7] lg:text-[34px]">
            Planificación semanal
          </h1>
          <p className="mt-0.5 hidden max-w-prose text-sm text-[#4B463E] dark:text-[#B4C0CE] md:block">
            Organiza las prendas en producción según la capacidad semanal y los
            días disponibles por actividad.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" className="h-10 gap-2 rounded-[10px]">
            <Link to="/produccion">
              <Scissors className="h-4 w-4" />
              Tablero de taller
            </Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowConfigDialog(true)}
            className="h-10 gap-2 rounded-[10px]"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Capacidad y días
          </Button>
        </div>
      </section>

      {/* Selector de semana y acciones */}
      <section className="flex flex-col justify-between gap-3 rounded-2xl border border-[#CDC6BA]/60 bg-white p-4 shadow-[0_10px_24px_-16px_rgba(20,35,52,0.08)] dark:border-[#2B3B4E]/60 dark:bg-[#111C2B] sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Semana anterior"
            onClick={() => setSemanaInicio((s) => addDaysIso(s, -7))}
            className="h-9 w-9 rounded-[10px]"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="min-w-[165px] rounded-[10px] border border-[#CDC6BA]/70 bg-[#FBF3E6]/70 px-3 py-1.5 text-center dark:border-[#2B3B4E] dark:bg-[#162436]">
            <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#7C5730] dark:text-[#EEBD8E]">
              Semana
            </p>
            <p className="text-sm font-semibold tabular-nums text-[#1E1B14] dark:text-[#EDF2F7]">
              {formatRangoSemana(semanaInicio, semanaFin)}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Semana siguiente"
            onClick={() => setSemanaInicio((s) => addDaysIso(s, 7))}
            className="h-9 w-9 rounded-[10px]"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setSemanaInicio(getMondayIso())}
            className="h-9 text-xs text-[#7C5730] dark:text-[#EEBD8E]"
          >
            Hoy
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {planes.length > 0 && (
            <span className="hidden text-xs tabular-nums text-[#4B463E] dark:text-[#B4C0CE] md:inline">
              {planes.length} {planes.length === 1 ? "plan" : "planes"} registrados
            </span>
          )}
          {(!planDetalle || planDetalle.estado === "Borrador") && (
            <Button
              type="button"
              disabled={busyAction === "generar"}
              onClick={() => void handleGenerarPropuesta()}
              className="h-10 gap-2 rounded-[10px] bg-[#142334] text-white hover:bg-[#1E3148] dark:bg-[#264363] dark:hover:bg-[#273A54]"
            >
              {busyAction === "generar" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : planDetalle ? (
                <RefreshCw className="h-4 w-4" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {planDetalle ? "Recalcular borrador" : "Generar propuesta"}
            </Button>
          )}
        </div>
      </section>

      {errorMsg && (
        <ErrorBanner message={errorMsg} onDismiss={() => setErrorMsg("")} />
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : !planDetalle ? (
        <EmptyState
          icon={CalendarDays}
          title="Sin plan para esta semana"
          description="Genera una propuesta automática en borrador usando tus prendas en producción y la capacidad configurada."
          action={
            <Button
              type="button"
              disabled={busyAction === "generar"}
              onClick={() => void handleGenerarPropuesta()}
              className="gap-2 bg-[#142334] text-white hover:bg-[#1E3148] dark:bg-[#264363] dark:hover:bg-[#273A54]"
            >
              <Sparkles className="h-4 w-4" />
              Generar propuesta semanal
            </Button>
          }
        />
      ) : (
        <>
          <PlanMetricasGrid
            plan={planDetalle}
            canConfirmar={canConfirmar}
            busyAction={busyAction}
            onConfirmar={() => void handleConfirmar()}
            onCerrar={() => void handleCerrar()}
          />

          <Tabs
            value={activeTab}
            onValueChange={(v) =>
              setActiveTab(v as "calendario" | "agenda" | "prendas")
            }
            className="space-y-4"
          >
            <TabsList className="grid w-full grid-cols-3 sm:w-[420px]">
              <TabsTrigger value="calendario" className="gap-1.5">
                <CalendarDays className="h-3.5 w-3.5" />
                Calendario
              </TabsTrigger>
              <TabsTrigger value="agenda" className="gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                Agenda ({planDetalle.bloques.length})
              </TabsTrigger>
              <TabsTrigger value="prendas" className="gap-1.5">
                <Layers className="h-3.5 w-3.5" />
                Prendas ({planDetalle.prendas.length})
              </TabsTrigger>
            </TabsList>

            {/* Vista Calendario estilo Google Calendar */}
            <TabsContent value="calendario" className="mt-0">
              <PlanCalendarioView
                plan={planDetalle}
                config={config}
                onSelectBloque={(b) => setBloqueEditTarget(b)}
                onMoveBloque={handleMoveBloque}
              />
            </TabsContent>

            {/* Agenda semanal por día */}
            <TabsContent value="agenda" className="mt-0 space-y-4">
              {planDetalle.bloques.length === 0 ? (
                <EmptyState
                  icon={Clock}
                  title="Sin bloques asignados"
                  description="No hay prendas pendientes en producción para distribuir esta semana."
                />
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {weekDays.map((day) => {
                    const bloquesDia = planDetalle.bloques.filter(
                      (b) => b.fecha === day.fecha
                    );
                    const minPlanDia = bloquesDia.reduce(
                      (acc, b) => acc + b.minutosPlanificados,
                      0
                    );
                    const minCapDia = disponibilidadPorDia[day.diaKey] ?? 0;

                    if (bloquesDia.length === 0 && minCapDia === 0) {
                      return null;
                    }

                    return (
                      <Card
                        key={day.fecha}
                        className="rounded-2xl border-[#CDC6BA]/60 bg-white shadow-[0_10px_24px_-16px_rgba(20,35,52,0.08)] dark:border-[#2B3B4E]/60 dark:bg-[#111C2B]"
                      >
                        <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-[#CDC6BA]/40 pb-3 dark:border-[#2B3B4E]/40">
                          <div>
                            <CardTitle className="text-base font-semibold text-[#254D70] dark:text-[#EDF2F7]">
                              {day.label} {day.dayNumber}
                            </CardTitle>
                            <p className="text-xs tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
                              Plan: {formatMinutos(minPlanDia)}
                              {minCapDia > 0
                                ? ` · Disp: ${formatMinutos(minCapDia)}`
                                : ""}
                            </p>
                          </div>
                          <Badge variant="outline" className="tabular-nums">
                            {bloquesDia.length}
                          </Badge>
                        </CardHeader>

                        <CardContent className="space-y-2.5 pt-3">
                          {bloquesDia.length === 0 ? (
                            <p className="py-4 text-center text-xs text-muted-foreground">
                              Sin bloques programados para este día.
                            </p>
                          ) : (
                            bloquesDia.map((b) => {
                              const badge = ESTADO_BLOQUE_BADGE[b.estado];
                              return (
                                <div
                                  key={b.id}
                                  className="flex flex-col gap-2 rounded-xl border border-[#CDC6BA]/60 bg-[#FBF3E6]/50 p-3 dark:border-[#2B3B4E]/60 dark:bg-[#162436]/50"
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                      <Link
                                        to={`/pedidos/${b.pedidoId}`}
                                        className="text-xs font-semibold uppercase tracking-[0.06em] tabular-nums text-[#7C5730] hover:underline dark:text-[#EEBD8E]"
                                      >
                                        {b.correlativo}
                                      </Link>
                                      <p className="truncate text-sm font-semibold text-[#1E1B14] dark:text-[#EDF2F7]">
                                        {ACTIVIDAD_LABELS[b.actividad]} ·{" "}
                                        {b.nombrePrenda}
                                      </p>
                                      <p className="truncate text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                                        {b.clienteNombre}
                                      </p>
                                    </div>
                                    <Badge
                                      variant="outline"
                                      className={`shrink-0 ${badge.className}`}
                                    >
                                      {badge.label}
                                    </Badge>
                                  </div>

                                  <div className="flex items-center justify-between gap-2 border-t border-[#CDC6BA]/40 pt-2 text-xs tabular-nums dark:border-[#2B3B4E]/40">
                                    <span className="text-[#4B463E] dark:text-[#B4C0CE]">
                                      Plan: {formatMinutos(b.minutosPlanificados)}{" "}
                                      · Real:{" "}
                                      {formatMinutos(b.minutosEfectivosReales)}
                                    </span>

                                    {planDetalle.estado !== "Cerrado" && (
                                      <Button
                                        type="button"
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => setBloqueEditTarget(b)}
                                        className="h-7 gap-1 px-2 text-xs text-[#254D70] dark:text-[#D4E4FB]"
                                      >
                                        <Pencil className="h-3 w-3" />
                                        Ajustar
                                      </Button>
                                    )}
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </TabsContent>

            {/* Prendas incluidas en el plan */}
            <TabsContent value="prendas" className="mt-0">
              {planDetalle.prendas.length === 0 ? (
                <EmptyState
                  icon={Layers}
                  title="Sin prendas incluidas"
                  description="Genera un borrador cuando existan pedidos en producción."
                />
              ) : (
                <Card className="overflow-hidden rounded-2xl border-[#CDC6BA]/60 bg-white dark:border-[#2B3B4E]/60 dark:bg-[#111C2B]">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-16">Prior.</TableHead>
                          <TableHead>Pedido</TableHead>
                          <TableHead>Prenda</TableHead>
                          <TableHead>Complejidad</TableHead>
                          <TableHead>Entrega</TableHead>
                          <TableHead className="text-right">Puntos</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {planDetalle.prendas.map((p) => (
                          <TableRow key={p.id}>
                            <TableCell className="font-semibold tabular-nums">
                              #{p.prioridad}
                            </TableCell>
                            <TableCell>
                              <Link
                                to={`/pedidos/${p.pedidoId}`}
                                className="font-semibold tabular-nums text-[#7C5730] hover:underline dark:text-[#EEBD8E]"
                              >
                                {p.correlativo}
                              </Link>
                              <p className="text-xs text-muted-foreground">
                                {p.clienteNombre}
                              </p>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <GarmentIcon
                                  codigoOrNombre={p.nombrePrenda}
                                  className="h-4 w-4 text-[#7C5730] dark:text-[#EEBD8E]"
                                />
                                <div>
                                  <p className="font-medium">{p.nombrePrenda}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {p.nombreDestinatario}
                                  </p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">{p.complejidad}</Badge>
                            </TableCell>
                            <TableCell className="tabular-nums">
                              {new Date(p.fechaPrometida).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="text-right font-semibold tabular-nums">
                              {p.puntosAsignados} pts
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </>
      )}

      <ConfiguracionCapacidadDialog
        open={showConfigDialog}
        onOpenChange={setShowConfigDialog}
        config={config}
        canEdit={canConfirmar}
        onSaved={(updated) => setConfig(updated)}
      />

      {planDetalle && (
        <ReprogramarBloqueDialog
          open={Boolean(bloqueEditTarget)}
          onOpenChange={(isOpen) => {
            if (!isOpen) setBloqueEditTarget(null);
          }}
          planId={planDetalle.id}
          semanaInicio={planDetalle.semanaInicio}
          bloque={bloqueEditTarget}
          onUpdated={(updated) => setPlanDetalle(updated)}
        />
      )}
    </div>
  );
};

export default PlanificacionPage;
