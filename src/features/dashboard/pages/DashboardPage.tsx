import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ChevronRight,
  Loader2,
  Plus,
  Ruler,
  Scissors,
  Shirt,
  Users,
} from "lucide-react";

import { getTiposPrendaService } from "@/features/catalogo/services/catalogo.services";
import { TipoPrendaResponse } from "@/features/catalogo/types/catalogo.interface";
import { searchClientesService } from "@/features/clientes/services/clientes.services";
import { ClienteResumen } from "@/features/clientes/types/clientes.interface";
import { useSessionStore } from "@/store/session.store";

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CL";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

const DashboardPage = () => {
  const user = useSessionStore((state) => state.user);
  const [clientes, setClientes] = useState<ClienteResumen[]>([]);
  const [catalogo, setCatalogo] = useState<TipoPrendaResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const cargarResumen = async () => {
      try {
        setIsLoading(true);
        const [clientesRes, catalogoRes] = await Promise.all([
          searchClientesService(),
          getTiposPrendaService(),
        ]);
        setClientes(clientesRes.data);
        setCatalogo(catalogoRes.data);
      } catch (error) {
        console.error("Error cargando resumen del taller:", error);
      } finally {
        setIsLoading(false);
      }
    };

    void cargarResumen();
  }, []);

  const totalDestinatarios = clientes.reduce(
    (acc, c) => acc + c.cantidadDestinatarios,
    0
  );

  return (
    <div className="flex flex-col gap-8">
      {/* Cabecera de página uniforme */}
      <section className="flex flex-col justify-between gap-5 border-b border-[#CDC6BA]/60 pb-5 dark:border-[#2B3B4E]/50 md:flex-row md:items-end md:gap-6 md:pb-6">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5">
            <Scissors
              aria-hidden="true"
              className="h-4 w-4 text-[#B4885D] dark:text-[#EEBD8E]"
            />
            <span className="text-xs font-medium uppercase tracking-[0.08em] text-[#7C5730] dark:text-[#EEBD8E]">
              Panel del taller
            </span>
          </div>
          <h1 className="font-['Crimson_Pro',serif] text-[28px] font-semibold leading-tight tracking-tight text-[#254D70] dark:text-[#EDF2F7] lg:text-[34px]">
            Bienvenido{user?.name ? `, ${user.name}` : ""}
          </h1>
          <p className="max-w-prose text-sm text-[#4B463E] dark:text-[#B4C0CE]">
            Resumen operativo de clientes, destinatarios con medidas registradas
            y catálogo activo de prendas.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 md:flex md:shrink-0 md:flex-wrap md:items-center">
          <Link
            to="/clientes"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[#142334] px-4 text-sm font-medium text-white transition-all hover:bg-[#1E3148] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#142334] focus-visible:ring-offset-2 dark:bg-[#264363] dark:hover:bg-[#273A54] dark:focus-visible:ring-[#264363] md:order-2 md:h-auto md:px-6 md:py-2.5"
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            <span className="md:hidden">Clientes</span>
            <span className="hidden md:inline">Gestionar clientes</span>
          </Link>

          <Link
            to="/catalogo"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] border border-[#CDC6BA] bg-white px-4 text-sm font-medium text-[#1E1B14] transition-all hover:bg-[#EFE7DB] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#142334] dark:border-[#2B3B4E] dark:bg-[#162436] dark:text-[#EDF2F7] dark:hover:bg-[#1E2F45] dark:focus-visible:ring-[#264363] md:order-1 md:h-auto md:py-2.5"
          >
            <Ruler
              aria-hidden="true"
              className="h-4 w-4 text-[#4B463E] dark:text-[#B4C0CE]"
            />
            <span>Ver catálogo</span>
          </Link>
        </div>
      </section>

      {/* Tarjetas de métricas */}
      {/* Bento grid: Indicadores + Clientes recientes (izq) y Catálogo activo (der) */}
      <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-7">
          {/* Indicadores principales */}
          <div
            aria-label="Indicadores del taller"
            className="animate-atelier-stagger grid grid-cols-3 items-stretch gap-2.5 md:gap-4"
          >
            <article className="flex h-full flex-col justify-between gap-2.5 rounded-2xl border border-[#CDC6BA]/60 bg-white p-3.5 shadow-[0_8px_20px_-12px_rgba(20,35,52,0.10)] dark:border-[#2B3B4E]/60 dark:bg-[#111C2B] dark:shadow-[0_12px_28px_-16px_rgba(0,0,0,0.35)] md:p-5 md:shadow-[0_12px_28px_-16px_rgba(20,35,52,0.10)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#4B463E] dark:text-[#B4C0CE] md:text-xs">
                  Clientes
                </span>
                <Users
                  aria-hidden="true"
                  className="hidden h-4 w-4 shrink-0 text-[#7C5730] dark:text-[#EEBD8E] md:block"
                />
              </div>
              <p className="py-1 text-center font-['Crimson_Pro',serif] text-[30px] font-semibold leading-none tabular-nums text-[#1E1B14] dark:text-[#EDF2F7] md:text-[36px]">
                {isLoading ? "—" : clientes.length}
              </p>
              <span className="mx-auto hidden rounded-full bg-[#F5EDE1] px-2.5 py-0.5 text-[11px] font-medium text-[#7C5730] dark:bg-[#162436] dark:text-[#EEBD8E] md:inline-block">
                Contratantes
              </span>
            </article>

            <article className="flex h-full flex-col justify-between gap-2.5 rounded-2xl border border-[#CDC6BA]/60 bg-white p-3.5 shadow-[0_8px_20px_-12px_rgba(20,35,52,0.10)] dark:border-[#2B3B4E]/60 dark:bg-[#111C2B] dark:shadow-[0_12px_28px_-16px_rgba(0,0,0,0.35)] md:p-5 md:shadow-[0_12px_28px_-16px_rgba(20,35,52,0.10)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#4B463E] dark:text-[#B4C0CE] md:text-xs">
                  <span className="md:hidden">Perfiles</span>
                  <span className="hidden md:inline">Destinatarios</span>
                </span>
                <Ruler
                  aria-hidden="true"
                  className="hidden h-4 w-4 shrink-0 text-[#7C5730] dark:text-[#EEBD8E] md:block"
                />
              </div>
              <p className="py-1 text-center font-['Crimson_Pro',serif] text-[30px] font-semibold leading-none tabular-nums text-[#1E1B14] dark:text-[#EDF2F7] md:text-[36px]">
                {isLoading ? "—" : totalDestinatarios}
              </p>
              <span className="mx-auto hidden rounded-full bg-[#F5EDE1] px-2.5 py-0.5 text-[11px] font-medium text-[#7C5730] dark:bg-[#162436] dark:text-[#EEBD8E] md:inline-block">
                Con medidas
              </span>
            </article>

            <article className="flex h-full flex-col justify-between gap-2.5 rounded-2xl border border-[#CDC6BA]/60 bg-white p-3.5 shadow-[0_8px_20px_-12px_rgba(20,35,52,0.10)] dark:border-[#2B3B4E]/60 dark:bg-[#111C2B] dark:shadow-[0_12px_28px_-16px_rgba(0,0,0,0.35)] md:p-5 md:shadow-[0_12px_28px_-16px_rgba(20,35,52,0.10)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#4B463E] dark:text-[#B4C0CE] md:text-xs">
                  <span className="md:hidden">Prendas</span>
                  <span className="hidden md:inline">Catálogo</span>
                </span>
                <Shirt
                  aria-hidden="true"
                  className="hidden h-4 w-4 shrink-0 text-[#7C5730] dark:text-[#EEBD8E] md:block"
                />
              </div>
              <p className="py-1 text-center font-['Crimson_Pro',serif] text-[30px] font-semibold leading-none tabular-nums text-[#1E1B14] dark:text-[#EDF2F7] md:text-[36px]">
                {isLoading ? "—" : catalogo.length}
              </p>
              <span className="mx-auto hidden rounded-full bg-[#F5EDE1] px-2.5 py-0.5 text-[11px] font-medium text-[#7C5730] dark:bg-[#162436] dark:text-[#EEBD8E] md:inline-block">
                Prendas activas
              </span>
            </article>
          </div>

          {/* Clientes recientes */}
          <article className="flex flex-1 flex-col gap-6 rounded-2xl border border-[#CDC6BA]/60 bg-white p-6 shadow-[0_12px_28px_-16px_rgba(20,35,52,0.10)] dark:border-[#2B3B4E]/60 dark:bg-[#111C2B] dark:shadow-[0_12px_28px_-16px_rgba(0,0,0,0.35)]">
            <header className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1">
                <h2 className="font-['Crimson_Pro',serif] text-[26px] font-semibold leading-tight text-[#254D70] dark:text-[#EDF2F7]">
                  Clientes recientes
                </h2>
                <p className="text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                  Accede rápido al historial y toma de medidas.
                </p>
              </div>
              <Link
                to="/clientes"
                className="inline-flex shrink-0 items-center gap-1 rounded-sm text-sm font-medium text-[#7C5730] transition-colors hover:text-[#142334] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#142334] dark:text-[#EEBD8E] dark:hover:text-[#EDF2F7] dark:focus-visible:ring-[#264363]"
              >
                <span>Ver todos</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </header>

            {isLoading ? (
              <div className="flex items-center gap-2 py-6 text-sm text-[#4B463E] dark:text-[#B4C0CE]">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Cargando clientes...</span>
              </div>
            ) : clientes.length === 0 ? (
              <p className="py-6 text-center text-sm text-[#4B463E] dark:text-[#B4C0CE]">
                Aún no hay clientes registrados. Crea el primero desde{" "}
                <Link
                  to="/clientes"
                  className="font-medium text-[#7C5730] underline dark:text-[#EEBD8E]"
                >
                  Clientes
                </Link>
                .
              </p>
            ) : (
              <div className="flex flex-col divide-y divide-[#CDC6BA]/50 dark:divide-[#2B3B4E]/50">
                {clientes.slice(0, 5).map((cliente) => (
                  <Link
                    key={cliente.id}
                    to={`/clientes/${cliente.id}`}
                    className="-mx-3 flex min-h-[44px] items-center justify-between gap-3 rounded-[10px] px-3 py-3 transition-all hover:bg-[#FBF3E6] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#142334] dark:hover:bg-[#162436] dark:focus-visible:ring-[#264363]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F5EDE1] text-xs font-semibold text-[#142334] dark:bg-[#162436] dark:text-[#D4E4FB]"
                      >
                        {getInitials(cliente.nombre)}
                      </span>
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate text-sm font-semibold text-[#1E1B14] dark:text-[#EDF2F7]">
                          {cliente.nombre}
                        </span>
                        <span className="text-xs tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
                          {cliente.telefono || cliente.email || "Sin contacto"}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span className="rounded-full border border-[#CDC6BA] bg-[#FBF3E6] px-3 py-1 text-xs font-medium tabular-nums text-[#4B463E] dark:border-[#2B3B4E] dark:bg-[#162436] dark:text-[#B4C0CE]">
                        {cliente.cantidadDestinatarios}{" "}
                        {cliente.cantidadDestinatarios === 1
                          ? "destinatario"
                          : "destinatarios"}
                      </span>
                      <ChevronRight
                        aria-hidden="true"
                        className="h-4 w-4 text-[#4B463E] dark:text-[#B4C0CE]"
                      />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </article>
        </div>

          {/* Catálogo activo (ocupa la altura de las dos filas en escritorio) */}
          <article className="flex h-full flex-col gap-6 rounded-2xl border border-[#CDC6BA]/60 bg-white p-6 shadow-[0_12px_28px_-16px_rgba(20,35,52,0.10)] dark:border-[#2B3B4E]/60 dark:bg-[#111C2B] dark:shadow-[0_12px_28px_-16px_rgba(0,0,0,0.35)] lg:col-span-5">
            <header className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1">
                <h2 className="font-['Crimson_Pro',serif] text-[26px] font-semibold leading-tight text-[#254D70] dark:text-[#EDF2F7]">
                  Catálogo activo
                </h2>
                <p className="text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                  Mano de obra base configurada.
                </p>
              </div>
              <Link
                to="/catalogo"
                className="inline-flex shrink-0 items-center gap-1 rounded-sm text-sm font-medium text-[#7C5730] transition-colors hover:text-[#142334] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#142334] dark:text-[#EEBD8E] dark:hover:text-[#EDF2F7] dark:focus-visible:ring-[#264363]"
              >
                <span>Administrar</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </header>

            <div className="flex flex-1 flex-col gap-3">
              {isLoading ? (
                <div className="flex items-center gap-2 py-6 text-sm text-[#4B463E] dark:text-[#B4C0CE]">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Cargando catálogo...</span>
                </div>
              ) : (
                catalogo.map((tipo) => (
                  <div
                    key={tipo.id}
                    className="flex items-center justify-between gap-3 rounded-[10px] border border-[#CDC6BA]/60 bg-[#FBF3E6]/70 px-4 py-3 dark:border-[#2B3B4E]/60 dark:bg-[#162436]"
                  >
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="truncate text-sm font-semibold text-[#1E1B14] dark:text-[#EDF2F7]">
                        {tipo.nombre}{" "}
                        <span className="text-xs font-normal text-[#7C5730] dark:text-[#EEBD8E]">
                          · {tipo.genero}
                        </span>
                      </span>
                      <span className="text-xs tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
                        {tipo.esquemaActivo?.camposRequeridos.length ?? 0} medidas
                        requeridas
                      </span>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#FFEEE0] px-3 py-1 text-sm font-semibold tabular-nums text-[#472A06] dark:bg-[#332414] dark:text-[#FFDCBD]">
                      ${tipo.precioBase.toFixed(2)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </article>
        </section>
    </div>
  );
};

export default DashboardPage;
