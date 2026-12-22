import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, RefreshCw, Scissors, Search } from "lucide-react";

import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PERMISSIONS } from "@/constants/permissions";
import { useSessionStore } from "@/store/session.store";
import { getApiErrorMessage } from "@/utils/apiError";
import { KanbanPrendaCard } from "../components/KanbanPrendaCard";
import { OmitirTareaDialog } from "../components/OmitirTareaDialog";
import { KANBAN_COLUMNS } from "../components/ProduccionHelpers";
import { SesionesTareaDialog } from "../components/SesionesTareaDialog";
import {
  abrirNuevoCicloAjustesService,
  completarTareaService,
  finalizarSesionService,
  getTableroKanbanService,
  iniciarSesionTareaService,
  retrocederTareaService,
} from "../services/produccion.services";
import {
  EtapaKanban,
  PrendaKanbanCardResponse,
  TareaProduccionResponse,
} from "../types/produccion.interface";

const ProduccionKanbanPage = () => {
  const canOmitir = useSessionStore((state) =>
    state.hasPermission(PERMISSIONS.ACTIVIDADES_OMITIR)
  );

  const [cards, setCards] = useState<PrendaKanbanCardResponse[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [mobileStage, setMobileStage] = useState<EtapaKanban>("Corte");
  const [draggingCard, setDraggingCard] =
    useState<PrendaKanbanCardResponse | null>(null);
  const [dragOverCol, setDragOverCol] = useState<EtapaKanban | null>(null);

  const [omitirTarget, setOmitirTarget] = useState<{
    card: PrendaKanbanCardResponse;
    tarea: TareaProduccionResponse;
  } | null>(null);

  const [sesionesTarget, setSesionesTarget] = useState<{
    card: PrendaKanbanCardResponse;
    tarea: TareaProduccionResponse;
  } | null>(null);

  const cargarTablero = useCallback(async (silent = false) => {
    try {
      if (!silent) setIsLoading(true);
      setErrorMsg("");
      const { data } = await getTableroKanbanService();
      setCards(data);
    } catch (error) {
      setErrorMsg(
        getApiErrorMessage(
          error,
          "No fue posible cargar el tablero de producción."
        )
      );
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void cargarTablero();
  }, [cargarTablero]);

  const filteredCards = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return cards;
    return cards.filter(
      (c) =>
        c.correlativo.toLowerCase().includes(term) ||
        c.clienteNombre.toLowerCase().includes(term) ||
        c.nombrePrenda.toLowerCase().includes(term) ||
        c.nombreDestinatario.toLowerCase().includes(term)
    );
  }, [cards, search]);

  const handleIniciar = async (tarea: TareaProduccionResponse) => {
    try {
      setBusyKey(`iniciar-${tarea.id}`);
      setErrorMsg("");
      await iniciarSesionTareaService(tarea.id);
      await cargarTablero(true);
    } catch (error) {
      setErrorMsg(
        getApiErrorMessage(error, "No fue posible iniciar la sesión.")
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handlePausar = async (tarea: TareaProduccionResponse) => {
    if (!tarea.sesionActiva) return;
    try {
      setBusyKey(`pausar-${tarea.id}`);
      setErrorMsg("");
      await finalizarSesionService(tarea.sesionActiva.id);
      await cargarTablero(true);
    } catch (error) {
      setErrorMsg(
        getApiErrorMessage(error, "No fue posible pausar la sesión.")
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleCompletar = async (tarea: TareaProduccionResponse) => {
    try {
      setBusyKey(`completar-${tarea.id}`);
      setErrorMsg("");
      await completarTareaService(tarea.id);
      await cargarTablero(true);
    } catch (error) {
      setErrorMsg(
        getApiErrorMessage(error, "No fue posible completar la etapa.")
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleNuevoCicloAjustes = async (prendaId: string) => {
    try {
      setBusyKey(`ajuste-${prendaId}`);
      setErrorMsg("");
      await abrirNuevoCicloAjustesService(prendaId);
      await cargarTablero(true);
    } catch (error) {
      setErrorMsg(
        getApiErrorMessage(error, "No fue posible abrir un nuevo ciclo de ajuste.")
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleRetroceder = async (tarea: TareaProduccionResponse) => {
    try {
      setBusyKey(`retroceder-${tarea.id}`);
      setErrorMsg("");
      await retrocederTareaService(tarea.id);
      await cargarTablero(true);
    } catch (error) {
      setErrorMsg(
        getApiErrorMessage(error, "No fue posible retroceder a la etapa anterior.")
      );
    } finally {
      setBusyKey(null);
    }
  };

  const getDropTransition = (
    card: PrendaKanbanCardResponse,
    targetCol: EtapaKanban
  ): "completar" | "ajuste" | "retroceder" | null => {
    if (card.etapaKanban === targetCol) return null;
    const currentIdx = KANBAN_COLUMNS.findIndex(
      (c) => c.key === card.etapaKanban
    );
    const targetIdx = KANBAN_COLUMNS.findIndex((c) => c.key === targetCol);

    if (
      card.etapaKanban !== "Terminado" &&
      card.tareaActual &&
      targetIdx === currentIdx + 1
    ) {
      return "completar";
    }

    if (
      card.etapaKanban !== "Terminado" &&
      card.tareaActual &&
      targetIdx === currentIdx - 1 &&
      card.tareaActual.orden > 1
    ) {
      return "retroceder";
    }

    if (
      targetCol === "Ajustes" &&
      (card.etapaKanban === "Prueba" ||
        card.etapaKanban === "RevisionFinal" ||
        card.etapaKanban === "Terminado")
    ) {
      return "ajuste";
    }

    return null;
  };

  const handleDropOnColumn = async (targetCol: EtapaKanban, targetLabel: string) => {
    const card = draggingCard;
    setDraggingCard(null);
    setDragOverCol(null);
    if (!card || card.etapaKanban === targetCol) return;

    const action = getDropTransition(card, targetCol);
    if (action === "completar" && card.tareaActual) {
      await handleCompletar(card.tareaActual);
      return;
    }

    if (action === "retroceder" && card.tareaActual) {
      await handleRetroceder(card.tareaActual);
      return;
    }

    if (action === "ajuste") {
      await handleNuevoCicloAjustes(card.prendaId);
      return;
    }

    setErrorMsg(
      `El flujo es secuencial: mueve la prenda a la etapa contigua o a Ajustes (${targetLabel}).`
    );
  };

  const sesionDialogTareaActualizada = useMemo(() => {
    if (!sesionesTarget) return null;
    const card = cards.find((c) => c.prendaId === sesionesTarget.card.prendaId);
    return (
      card?.tareas.find((t) => t.id === sesionesTarget.tarea.id) ??
      sesionesTarget.tarea
    );
  }, [cards, sesionesTarget]);

  const renderSwimlane = (
    col: (typeof KANBAN_COLUMNS)[number],
    layoutClassName: string,
    enableDragDrop: boolean,
    showHeader = true
  ) => {
    const colCards = filteredCards.filter((c) => c.etapaKanban === col.key);
    const isValidDropTarget =
      enableDragDrop &&
      draggingCard !== null &&
      getDropTransition(draggingCard, col.key) !== null;
    const isHovered = enableDragDrop && dragOverCol === col.key;

    return (
      <section
        key={col.key}
        onDragOver={
          enableDragDrop
            ? (e) => {
                if (!draggingCard) return;
                e.preventDefault();
                e.dataTransfer.dropEffect = isValidDropTarget ? "move" : "none";
                if (dragOverCol !== col.key) setDragOverCol(col.key);
              }
            : undefined
        }
        onDragLeave={
          enableDragDrop
            ? () => {
                if (dragOverCol === col.key) setDragOverCol(null);
              }
            : undefined
        }
        onDrop={
          enableDragDrop
            ? (e) => {
                e.preventDefault();
                void handleDropOnColumn(col.key, col.label);
              }
            : undefined
        }
        className={`flex flex-col gap-3 rounded-2xl border p-3.5 transition-all duration-200 ${layoutClassName} ${
          isHovered && isValidDropTarget
            ? "border-[#B4885D] bg-[#FFEEE0]/60 ring-2 ring-[#B4885D]/40 dark:border-[#EEBD8E] dark:bg-[#1E2E42]/70 dark:ring-[#EEBD8E]/40"
            : isValidDropTarget
              ? "border-dashed border-[#B4885D]/70 bg-[#FBF3E6]/70 dark:border-[#EEBD8E]/50 dark:bg-[#111C2B]/80"
              : "border-[#CDC6BA]/60 bg-[#EFE7DB]/50 dark:border-[#2B3B4E]/60 dark:bg-[#0B131E]/60"
        }`}
      >
        {showHeader && (
          <header className="flex shrink-0 items-center justify-between gap-2 border-b border-[#CDC6BA]/50 pb-2.5 dark:border-[#2B3B4E]/50">
            <div>
              <h2 className="text-sm font-semibold text-[#1E1B14] dark:text-[#EDF2F7]">
                {col.label}
              </h2>
              <p className="text-[11px] text-[#4B463E] dark:text-[#B4C0CE]">
                {col.subtitle}
              </p>
            </div>
            <Badge variant="outline" className="tabular-nums">
              {colCards.length}
            </Badge>
          </header>
        )}

        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pr-1">
          {colCards.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2.5 px-4 py-6 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-dashed border-[#CDC6BA] bg-[#FBF3E6]/70 text-[#7C5730]/75 dark:border-[#2B3B4E] dark:bg-[#162436]/60 dark:text-[#EEBD8E]/75">
                <col.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="space-y-0.5">
                <p className="text-xs font-medium text-[#4B463E] dark:text-[#B4C0CE]">
                  Sin prendas en esta etapa
                </p>
                <p className="text-[11px] text-[#4B463E]/70 dark:text-[#B4C0CE]/60">
                  {col.emptyHint}
                </p>
              </div>
            </div>
          ) : (
            colCards.map((card) => (
              <KanbanPrendaCard
                key={card.prendaId}
                card={card}
                busyKey={busyKey}
                canOmitir={canOmitir}
                isDragging={
                  enableDragDrop && draggingCard?.prendaId === card.prendaId
                }
                onDragStart={
                  enableDragDrop
                    ? (c) => {
                        setErrorMsg("");
                        setDraggingCard(c);
                      }
                    : undefined
                }
                onDragEnd={
                  enableDragDrop
                    ? () => {
                        setDraggingCard(null);
                        setDragOverCol(null);
                      }
                    : undefined
                }
                onIniciar={(t) => void handleIniciar(t)}
                onPausar={(t) => void handlePausar(t)}
                onCompletar={(t) => void handleCompletar(t)}
                onOmitir={(c, t) => setOmitirTarget({ card: c, tarea: t })}
                onVerSesiones={(c, t) =>
                  setSesionesTarget({ card: c, tarea: t })
                }
                onNuevoCicloAjustes={(pid) => void handleNuevoCicloAjustes(pid)}
              />
            ))
          )}
        </div>
      </section>
    );
  };

  return (
    <div className="animate-atelier-enter flex flex-col gap-3 md:-mb-5 md:gap-4">
      <section className="flex flex-col justify-between gap-3 border-b border-[#CDC6BA]/60 pb-3 dark:border-[#2B3B4E]/50 md:flex-row md:items-end md:gap-4 md:pb-4">
        <div>
          <div className="flex items-center gap-1.5">
            <Scissors className="h-4 w-4 text-[#B4885D] dark:text-[#EEBD8E]" />
            <span className="text-xs font-medium uppercase tracking-[0.08em] text-[#7C5730] dark:text-[#EEBD8E]">
              Producción operativa
            </span>
          </div>
          <h1 className="font-['Crimson_Pro',serif] text-2xl font-semibold text-[#1E1B14] dark:text-[#EDF2F7] md:text-3xl">
            Tablero de taller
          </h1>
          <p className="mt-0.5 hidden text-sm text-[#4B463E] dark:text-[#B4C0CE] md:block">
            Flujo fijo por prenda: Corte, Costura, Prueba, Ajustes y Revisión final.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B463E] dark:text-[#B4C0CE]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar pedido, cliente o prenda..."
              className="h-10 rounded-[10px] pl-9 md:h-11"
            />
          </div>
          <Button
            asChild
            variant="outline"
            className="h-10 shrink-0 gap-2 rounded-[10px] px-3 md:h-11 md:px-4"
          >
            <Link to="/planificacion">
              <CalendarDays className="h-4 w-4" />
              <span className="hidden sm:inline">Plan semanal</span>
            </Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => void cargarTablero()}
            aria-label="Actualizar tablero"
            className="h-10 shrink-0 gap-2 rounded-[10px] px-3 md:h-11 md:px-4"
          >
            <RefreshCw className="h-4 w-4" />
            <span className="hidden sm:inline">Actualizar</span>
          </Button>
        </div>
      </section>

      {errorMsg && <ErrorBanner message={errorMsg} />}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {[1, 2, 3, 4, 5, 6].map((col) => (
            <div
              key={col}
              className="space-y-3 rounded-2xl border border-[#CDC6BA]/60 bg-[#EFE7DB]/40 p-3 dark:border-[#2B3B4E]/60 dark:bg-[#111C2B]/60"
            >
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-32 w-full rounded-xl" />
            </div>
          ))}
        </div>
      ) : cards.length === 0 ? (
        <EmptyState
          icon={Scissors}
          title="Sin prendas en producción"
          description="Habilita un pedido confirmado para generar automáticamente sus tareas en el tablero."
          action={
            <Button asChild>
              <Link to="/pedidos">Ir a pedidos</Link>
            </Button>
          }
        />
      ) : (
        <>
          {/* Móvil (< md): una etapa a la vez con Tabs */}
          <div className="md:hidden">
            <Tabs
              value={mobileStage}
              onValueChange={(v) => setMobileStage(v as EtapaKanban)}
              className="w-full"
            >
              <TabsList className="flex h-auto w-full justify-start gap-1 overflow-x-auto rounded-xl p-1">
                {KANBAN_COLUMNS.map((col) => {
                  const count = filteredCards.filter(
                    (c) => c.etapaKanban === col.key
                  ).length;
                  return (
                    <TabsTrigger
                      key={col.key}
                      value={col.key}
                      className="shrink-0 gap-1.5 rounded-lg px-3 py-1.5 text-xs"
                    >
                      <span>{col.label}</span>
                      <span className="tabular-nums opacity-75">
                        ({count})
                      </span>
                    </TabsTrigger>
                  );
                })}
              </TabsList>

              {KANBAN_COLUMNS.map((col) => (
                <TabsContent key={col.key} value={col.key} className="mt-2.5">
                  {renderSwimlane(col, "min-h-[180px] w-full", false, false)}
                </TabsContent>
              ))}
            </Tabs>
          </div>

          {/* Tablet y Escritorio (md+): Kanban horizontal de 6 piscinas con scroll horizontal */}
          <div className="hidden gap-4 overflow-x-auto pb-1 md:flex md:h-[calc(100dvh-18.25rem)] md:min-h-[340px]">
            {KANBAN_COLUMNS.map((col) =>
              renderSwimlane(col, "h-full min-h-[320px] min-w-[285px] flex-1", true, true)
            )}
          </div>
        </>
      )}

      <OmitirTareaDialog
        open={Boolean(omitirTarget)}
        onOpenChange={(open) => {
          if (!open) setOmitirTarget(null);
        }}
        tarea={omitirTarget?.tarea ?? null}
        contextoLabel={
          omitirTarget
            ? `${omitirTarget.card.correlativo} · ${omitirTarget.card.nombrePrenda}`
            : undefined
        }
        onCompleted={() => cargarTablero(true)}
      />

      <SesionesTareaDialog
        open={Boolean(sesionesTarget)}
        onOpenChange={(open) => {
          if (!open) setSesionesTarget(null);
        }}
        tarea={sesionDialogTareaActualizada}
        contextoLabel={
          sesionesTarget
            ? `${sesionesTarget.card.correlativo} · ${sesionesTarget.card.nombrePrenda}`
            : undefined
        }
        onUpdated={() => cargarTablero(true)}
      />
    </div>
  );
};

export default ProduccionKanbanPage;
