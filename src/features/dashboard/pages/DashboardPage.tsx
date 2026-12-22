import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  CalendarClock,
  ChevronRight,
  Plus,
  Scissors,
} from "lucide-react";

import { GarmentIcon } from "@/components/shared/GarmentIcon";
import { Skeleton } from "@/components/ui/skeleton";
import { getTiposPrendaService } from "@/features/catalogo/services/catalogo.services";
import type { TipoPrendaResponse } from "@/features/catalogo/types/catalogo.interface";
import { searchClientesService } from "@/features/clientes/services/clientes.services";
import type { ClienteResumen } from "@/features/clientes/types/clientes.interface";
import { listPedidosService } from "@/features/pedidos/services/pedidos.services";
import type {
  EstadoPedido,
  PedidoResumenResponse,
} from "@/features/pedidos/types/pedidos.interface";
import { getResumenReportesService } from "@/features/reportes/services/reportes.services";
import type { ResumenReportesResponse } from "@/features/reportes/types/reportes.interface";
import { useSessionStore } from "@/store/session.store";

type TabIzquierdo = "pedidos" | "clientes";

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CL";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

const formatMoney = (value: number) =>
  `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const ESTADO_LABELS: Record<EstadoPedido, string> = {
  Confirmado: "Confirmado",
  EnProduccion: "En taller",
  Terminado: "Terminado",
  Entregado: "Entregado",
  Cancelado: "Cancelado",
};

const ESTADO_CLASSES: Record<EstadoPedido, string> = {
  Confirmado:
    "bg-[#EFE7DB] text-[#4B463E] dark:bg-[#1E2E42] dark:text-[#B4C0CE]",
  EnProduccion:
    "bg-[#FFEEE0] text-[#7C5730] dark:bg-[#332414] dark:text-[#EEBD8E]",
  Terminado:
    "bg-[#E3F1EA] text-[#1F6E43] dark:bg-[#173326] dark:text-[#7CE0A6]",
  Entregado:
    "bg-[#E5EDF5] text-[#254D70] dark:bg-[#1A2F45] dark:text-[#9AC1E8]",
  Cancelado:
    "bg-[#FFDAD6]/70 text-[#BA1A1A] dark:bg-[#93000A]/30 dark:text-[#FFB4AB]",
};

const ACTIVIDAD_LABELS: Record<string, string> = {
  Corte: "Corte",
  Costura: "Costura",
  Prueba: "Prueba",
  Ajustes: "Ajustes",
  RevisionFinal: "Revisión final",
};

const DashboardPage = () => {
  const user = useSessionStore((state) => state.user);
  const [clientes, setClientes] = useState<ClienteResumen[]>([]);
  const [catalogo, setCatalogo] = useState<TipoPrendaResponse[]>([]);
  const [pedidos, setPedidos] = useState<PedidoResumenResponse[]>([]);
  const [resumen, setResumen] = useState<ResumenReportesResponse | null>(null);
  const [activeTab, setActiveTab] = useState<TabIzquierdo>("pedidos");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const cargarResumen = async () => {
      try {
        setIsLoading(true);
        const [clientesRes, catalogoRes, pedidosRes, resumenRes] =
          await Promise.all([
            searchClientesService(),
            getTiposPrendaService(),
            listPedidosService(),
            getResumenReportesService(),
          ]);
        setClientes(clientesRes.data);
        setCatalogo(catalogoRes.data);
        setPedidos(pedidosRes.data);
        setResumen(resumenRes.data);
      } catch (error) {
        console.error("Error cargando resumen del taller:", error);
      } finally {
        setIsLoading(false);
      }
    };

    void cargarResumen();
  }, []);

  const pedidosActivos = useMemo(
    () =>
      pedidos
        .filter((p) => p.estado !== "Entregado" && p.estado !== "Cancelado")
        .sort(
          (a, b) =>
            new Date(a.fechaPrometida).getTime() -
            new Date(b.fechaPrometida).getTime()
        )
        .slice(0, 6),
    [pedidos]
  );

  const porcentajeCobrado = useMemo(() => {
    if (!resumen || resumen.totalFacturado <= 0) return 0;
    return Math.min(
      100,
      Math.round((resumen.totalCobrado / resumen.totalFacturado) * 100)
    );
  }, [resumen]);

  const maxTareasEtapa = useMemo(() => {
    if (!resumen) return 1;
    return Math.max(
      1,
      ...resumen.tiemposPorActividad.map((a) => a.tareasCompletadas)
    );
  }, [resumen]);

  return (
    <div className="flex flex-col gap-6 pb-4">
      {/* Cabecera editorial limpia */}
      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-medium text-[#7C5730] dark:text-[#EEBD8E]">
            Atelier Elmer · Resumen de hoy
          </p>
          <h1 className="font-['Crimson_Pro',serif] text-[30px] font-semibold leading-tight tracking-tight text-[#142334] dark:text-[#EDF2F7] lg:text-[36px]">
            Bienvenido{user?.name ? `, ${user.name}` : ""}
          </h1>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <Link
            to="/produccion"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-[#CDC6BA]/80 bg-white/90 px-4 text-sm font-medium text-[#142334] transition-all hover:bg-white hover:shadow-xs active:scale-[0.98] dark:border-[#2B3B4E] dark:bg-[#111C2B] dark:text-[#EDF2F7] dark:hover:bg-[#162436]"
          >
            <Scissors aria-hidden="true" className="h-4 w-4 text-[#7C5730] dark:text-[#EEBD8E]" />
            <span>Tablero de taller</span>
          </Link>

          <Link
            to="/cotizaciones?nuevo=1"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#142334] px-5 text-sm font-medium text-white shadow-[0_8px_18px_-8px_rgba(20,35,52,0.5)] transition-all hover:bg-[#1E3148] active:scale-[0.98] dark:bg-[#EEBD8E] dark:text-[#0B131E] dark:hover:bg-[#FFDCBD]"
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            <span>Nueva cotización</span>
          </Link>
        </div>
      </section>

      {/* Fila superior Bento: 1 Hero oscura + 2 KPIs claros con altura uniforme */}
      <section
        aria-label="Indicadores principales del taller"
        className="animate-atelier-stagger grid grid-cols-1 items-stretch gap-4 md:grid-cols-3"
      >
        {/* Hero Card (Azul marino profundo + acento dorado latón) */}
        <article className="atelier-card-lift relative flex h-full min-h-[156px] flex-col justify-between overflow-hidden rounded-[20px] bg-[#142334] p-5 text-white shadow-[0_18px_36px_-18px_rgba(20,35,52,0.45)] dark:border dark:border-[#2B3B4E]/80 dark:bg-[#162436]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#EEBD8E]/12 blur-2xl"
          />
          <div className="relative flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#EAF1FF]/75">
              Cobrado en el taller
            </span>
            <Link
              to="/reportes"
              className="inline-flex items-center gap-0.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-[#EEBD8E] transition-colors hover:bg-white/15"
            >
              <span>Reportes</span>
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="relative my-2 flex items-baseline gap-2.5">
            {isLoading ? (
              <Skeleton className="h-10 w-36 bg-white/15" />
            ) : (
              <p className="font-['Crimson_Pro',serif] text-[38px] font-semibold leading-none tabular-nums tracking-tight text-white">
                {formatMoney(resumen?.totalCobrado ?? 0)}
              </p>
            )}
            {!isLoading && (
              <span className="text-xs font-medium tabular-nums text-[#EEBD8E]">
                {porcentajeCobrado}%
              </span>
            )}
          </div>

          <div className="relative space-y-2">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/12">
              <div
                className="animate-atelier-bar h-full rounded-full bg-[#EEBD8E]"
                style={{ width: `${porcentajeCobrado}%` }}
              />
            </div>
            <p className="truncate text-xs tabular-nums text-[#EAF1FF]/70">
              Facturado {formatMoney(resumen?.totalFacturado ?? 0)} · Saldo{" "}
              {formatMoney(resumen?.saldoPendienteTotal ?? 0)}
            </p>
          </div>
        </article>

        {/* KPI 2: En producción (blanco sereno + sparkline sutil) */}
        <article className="atelier-card-lift flex h-full min-h-[156px] flex-col justify-between rounded-[20px] border-transparent bg-white p-5 shadow-[0_8px_24px_-12px_rgba(20,35,52,0.06)] dark:border dark:border-[#2B3B4E]/55 dark:bg-[#111C2B]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#4B463E] dark:text-[#B4C0CE]">
              Pedidos en producción
            </span>
            <Link
              to="/produccion"
              className="inline-flex items-center gap-0.5 text-xs font-medium text-[#7C5730] transition-colors hover:text-[#142334] dark:text-[#EEBD8E] dark:hover:text-white"
            >
              <span>Ver</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="my-2 flex items-end justify-between gap-3">
            {isLoading ? (
              <Skeleton className="h-10 w-20" />
            ) : (
              <p className="font-['Crimson_Pro',serif] text-[38px] font-semibold leading-none tabular-nums tracking-tight text-[#142334] dark:text-[#EDF2F7]">
                {resumen?.pedidosEnProduccion ?? 0}
              </p>
            )}
            <svg
              aria-hidden="true"
              viewBox="0 0 96 28"
              className="h-7 w-24 shrink-0 overflow-visible"
            >
              <path
                d="M2 22 C18 22, 22 10, 36 14 C50 18, 56 6, 70 10 C82 13, 86 4, 94 5"
                fill="none"
                stroke="#B4885D"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="94" cy="5" r="2.5" fill="#142334" className="dark:fill-[#EEBD8E]" />
            </svg>
          </div>

          <p className="truncate text-xs tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
            {resumen?.pedidosTerminadosPendientesEntrega ?? 0} listos por entregar
            · {resumen?.pedidosTotales ?? 0} totales
          </p>
        </article>

        {/* KPI 3: Cumplimiento a tiempo */}
        <article className="atelier-card-lift flex h-full min-h-[156px] flex-col justify-between rounded-[20px] border-transparent bg-white p-5 shadow-[0_8px_24px_-12px_rgba(20,35,52,0.06)] dark:border dark:border-[#2B3B4E]/55 dark:bg-[#111C2B]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#4B463E] dark:text-[#B4C0CE]">
              Cumplimiento a tiempo
            </span>
            <Link
              to="/planificacion"
              className="inline-flex items-center gap-0.5 text-xs font-medium text-[#7C5730] transition-colors hover:text-[#142334] dark:text-[#EEBD8E] dark:hover:text-white"
            >
              <span>Agenda</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="my-2">
            {isLoading ? (
              <Skeleton className="h-10 w-24" />
            ) : (
              <p className="font-['Crimson_Pro',serif] text-[38px] font-semibold leading-none tabular-nums tracking-tight text-[#1F6E43] dark:text-[#7CE0A6]">
                {resumen?.porcentajeCumplimiento ?? 100}%
              </p>
            )}
          </div>

          <div className="space-y-2">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFE7DB] dark:bg-[#1E2E42]">
              <div
                className="animate-atelier-bar h-full rounded-full bg-[#1F6E43] dark:bg-[#7CE0A6]"
                style={{ width: `${resumen?.porcentajeCumplimiento ?? 100}%` }}
              />
            </div>
            <p className="truncate text-xs tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
              {resumen?.pedidosEntregados ?? 0} entregados · {clientes.length}{" "}
              clientes activos
            </p>
          </div>
        </article>
      </section>

      {/* Grid Bento Asimétrico (7/5) */}
      <section className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* Columna izquierda: Pedidos activos / Clientes recientes con tabs de subrayado fino (estilo BankDash) */}
        <article className="flex flex-col rounded-[20px] border-transparent bg-white p-5 shadow-[0_8px_24px_-12px_rgba(20,35,52,0.06)] dark:border dark:border-[#2B3B4E]/55 dark:bg-[#111C2B] sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#CDC6BA]/45 pb-3 dark:border-[#2B3B4E]/60">
            <div className="flex items-center gap-5" role="tablist" aria-label="Vista rápida">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "pedidos"}
                onClick={() => setActiveTab("pedidos")}
                className={`relative pb-3 -mb-[13px] text-sm font-medium transition-colors ${
                  activeTab === "pedidos"
                    ? "text-[#142334] dark:text-[#EDF2F7]"
                    : "text-[#4B463E]/70 hover:text-[#142334] dark:text-[#B4C0CE]/70 dark:hover:text-[#EDF2F7]"
                }`}
              >
                Pedidos activos
                {activeTab === "pedidos" && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#142334] transition-all dark:bg-[#EEBD8E]" />
                )}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "clientes"}
                onClick={() => setActiveTab("clientes")}
                className={`relative pb-3 -mb-[13px] text-sm font-medium transition-colors ${
                  activeTab === "clientes"
                    ? "text-[#142334] dark:text-[#EDF2F7]"
                    : "text-[#4B463E]/70 hover:text-[#142334] dark:text-[#B4C0CE]/70 dark:hover:text-[#EDF2F7]"
                }`}
              >
                Clientes recientes
                {activeTab === "clientes" && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#142334] transition-all dark:bg-[#EEBD8E]" />
                )}
              </button>
            </div>

            <Link
              to={activeTab === "pedidos" ? "/pedidos" : "/clientes"}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#7C5730] transition-colors hover:text-[#142334] dark:text-[#EEBD8E] dark:hover:text-white"
            >
              <span>Ver todos</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3 pt-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-14 rounded-xl" />
              ))}
            </div>
          ) : activeTab === "pedidos" ? (
            pedidosActivos.length === 0 ? (
              <p className="py-10 text-center text-sm text-[#4B463E] dark:text-[#B4C0CE]">
                No hay pedidos activos en este momento.
              </p>
            ) : (
              <div className="divide-y divide-[#CDC6BA]/35 pt-1 dark:divide-[#2B3B4E]/45">
                {pedidosActivos.map((p) => (
                  <Link
                    key={p.id}
                    to={`/pedidos/${p.id}`}
                    className="-mx-2 flex items-center justify-between gap-3 rounded-xl px-2 py-3.5 transition-colors hover:bg-[#FBF3E6]/75 dark:hover:bg-[#162436]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[#142334] dark:text-[#EDF2F7]">
                          {p.clienteNombre}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${ESTADO_CLASSES[p.estado]}`}
                        >
                          {ESTADO_LABELS[p.estado]}
                        </span>
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
                        <span>{p.correlativo}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <CalendarClock className="h-3 w-3 text-[#7C5730] dark:text-[#EEBD8E]" />
                          Entrega{" "}
                          {new Date(p.fechaPrometida).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span className="text-sm font-semibold tabular-nums text-[#142334] dark:text-[#EDF2F7]">
                        {formatMoney(p.totalAcordado)}
                      </span>
                      <ChevronRight className="h-4 w-4 text-[#4B463E]/60 dark:text-[#B4C0CE]/60" />
                    </div>
                  </Link>
                ))}
              </div>
            )
          ) : clientes.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#4B463E] dark:text-[#B4C0CE]">
              Aún no hay clientes registrados.
            </p>
          ) : (
            <div className="divide-y divide-[#CDC6BA]/35 pt-1 dark:divide-[#2B3B4E]/45">
              {clientes.slice(0, 6).map((cliente) => (
                <Link
                  key={cliente.id}
                  to={`/clientes/${cliente.id}`}
                  className="-mx-2 flex items-center justify-between gap-3 rounded-xl px-2 py-3.5 transition-colors hover:bg-[#FBF3E6]/75 dark:hover:bg-[#162436]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F5EDE1] text-xs font-semibold text-[#142334] dark:bg-[#162436] dark:text-[#EEBD8E]">
                      {getInitials(cliente.nombre)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#142334] dark:text-[#EDF2F7]">
                        {cliente.nombre}
                      </p>
                      <p className="truncate text-xs tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
                        {cliente.telefono || cliente.email || "Sin contacto"}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-xs tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
                      {cliente.cantidadDestinatarios} perf.
                    </span>
                    <ChevronRight className="h-4 w-4 text-[#4B463E]/60 dark:text-[#B4C0CE]/60" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </article>

        {/* Columna derecha: Pulso del taller (barras delgadas estilo Spark) + Catálogo limpio */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          <article className="flex flex-col gap-4 rounded-[20px] border-transparent bg-white p-5 shadow-[0_8px_24px_-12px_rgba(20,35,52,0.06)] dark:border dark:border-[#2B3B4E]/55 dark:bg-[#111C2B] sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-['Crimson_Pro',serif] text-[22px] font-semibold leading-tight text-[#142334] dark:text-[#EDF2F7]">
                Pulso del taller
              </h2>
              <span className="text-xs tabular-nums text-[#7C5730] dark:text-[#EEBD8E]">
                {resumen?.prendasTerminadas ?? 0} prendas listas
              </span>
            </div>

            {isLoading || !resumen ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-7 rounded-lg" />
                ))}
              </div>
            ) : (
              <div className="space-y-3.5">
                {resumen.tiemposPorActividad.map((item, idx) => {
                  const pct = Math.max(
                    item.tareasCompletadas > 0 ? 12 : 0,
                    Math.round((item.tareasCompletadas / maxTareasEtapa) * 100)
                  );
                  return (
                    <div key={item.actividad} className="space-y-1.5">
                      <div className="flex items-baseline justify-between gap-2 text-xs">
                        <span className="font-medium text-[#142334] dark:text-[#EDF2F7]">
                          {ACTIVIDAD_LABELS[item.actividad] ?? item.actividad}
                        </span>
                        <span className="tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
                          {item.tareasCompletadas} tareas · {item.promedioMinutos}{" "}
                          min prom.
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFE7DB] dark:bg-[#1E2E42]">
                        <div
                          className="animate-atelier-bar h-full rounded-full bg-[#142334] dark:bg-[#EEBD8E]"
                          style={{
                            width: `${pct}%`,
                            animationDelay: `${idx * 65}ms`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </article>

          <article className="flex flex-col rounded-[20px] border-transparent bg-white p-5 shadow-[0_8px_24px_-12px_rgba(20,35,52,0.06)] dark:border dark:border-[#2B3B4E]/55 dark:bg-[#111C2B] sm:p-6">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2 className="font-['Crimson_Pro',serif] text-[22px] font-semibold leading-tight text-[#142334] dark:text-[#EDF2F7]">
                Catálogo base
              </h2>
              <Link
                to="/catalogo"
                className="inline-flex items-center gap-0.5 text-xs font-medium text-[#7C5730] transition-colors hover:text-[#142334] dark:text-[#EEBD8E] dark:hover:text-white"
              >
                <span>Administrar</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {isLoading ? (
              <div className="space-y-2.5 pt-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 rounded-lg" />
                ))}
              </div>
            ) : (
              <div className="divide-y divide-[#CDC6BA]/35 dark:divide-[#2B3B4E]/45">
                {catalogo.slice(0, 5).map((tipo) => (
                  <div
                    key={tipo.id}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F5EDE1] text-[#7C5730] dark:bg-[#162436] dark:text-[#EEBD8E]">
                        <GarmentIcon codigoOrNombre={tipo.nombre} className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#142334] dark:text-[#EDF2F7]">
                          {tipo.nombre}
                        </p>
                        <p className="text-[11px] text-[#4B463E] dark:text-[#B4C0CE]">
                          {tipo.genero} ·{" "}
                          {tipo.esquemaActivo?.camposRequeridos.length ?? 0}{" "}
                          medidas
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-sm font-semibold tabular-nums text-[#142334] dark:text-[#EDF2F7]">
                      {formatMoney(tipo.precioBase)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </article>
        </div>
      </section>
    </div>
  );
};

export default DashboardPage;
