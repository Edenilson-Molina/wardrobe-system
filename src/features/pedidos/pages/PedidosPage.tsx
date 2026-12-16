import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Calendar,
  ChevronRight,
  ClipboardList,
  Loader2,
  Scissors,
  Search,
} from "lucide-react";

import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { listPedidosService } from "../services/pedidos.services";
import { EstadoPedido, PedidoResumenResponse } from "../types/pedidos.interface";

const ESTADO_PEDIDO_BADGE: Record<EstadoPedido, string> = {
  Confirmado: "border-[#B4885D]/50 bg-[#FFEEE0] text-[#472A06] dark:border-[#EEBD8E]/40 dark:bg-[#332414] dark:text-[#FFDCBD]",
  EnProduccion: "border-[#264363]/40 bg-[#EAF1FF] text-[#142334] dark:border-[#D4E4FB]/30 dark:bg-[#1E2F45] dark:text-[#D4E4FB]",
  Terminado: "border-[#1F6E43]/40 bg-[#1F6E43]/10 text-[#1F6E43] dark:border-[#3DA86E]/40 dark:bg-[#1F6E43]/20 dark:text-[#7CE0A6]",
  Entregado: "border-[#1F6E43]/40 bg-[#1F6E43]/15 text-[#1F6E43] dark:border-[#3DA86E]/40 dark:bg-[#1F6E43]/25 dark:text-[#7CE0A6]",
  Cancelado: "border-[#BA1A1A]/40 bg-[#FFDAD6] text-[#410002] dark:border-[#FFB4AB]/40 dark:bg-[#93000A]/50 dark:text-[#FFDAD6]",
};

const PedidosPage = () => {
  const [pedidos, setPedidos] = useState<PedidoResumenResponse[]>([]);
  const [query, setQuery] = useState("");
  const [estadoFiltro, setEstadoFiltro] = useState<EstadoPedido | "">("");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const cargarPedidos = async (search?: string, estado?: EstadoPedido | "") => {
    try {
      setIsLoading(true);
      setErrorMessage("");
      const { data } = await listPedidosService({
        q: search?.trim() || undefined,
        estado: estado || undefined,
      });
      setPedidos(data);
    } catch (error) {
      console.error("Error cargando pedidos:", error);
      setErrorMessage("No fue posible consultar los pedidos.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void cargarPedidos();
  }, []);

  return (
    <div className="flex flex-col gap-8">
      <section className="flex items-end justify-between gap-4 border-b border-[#CDC6BA]/60 pb-5 dark:border-[#2B3B4E]/50 md:gap-6 md:pb-6">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5">
            <Scissors
              aria-hidden="true"
              className="h-4 w-4 text-[#B4885D] dark:text-[#EEBD8E]"
            />
            <span className="text-xs font-medium uppercase tracking-[0.08em] text-[#7C5730] dark:text-[#EEBD8E]">
              Órdenes confirmadas
            </span>
          </div>
          <h1 className="font-['Crimson_Pro',serif] text-[28px] font-semibold leading-tight tracking-tight text-[#1E1B14] dark:text-[#EDF2F7] lg:text-[34px]">
            Pedidos
          </h1>
          <p className="hidden max-w-prose text-sm text-[#4B463E] dark:text-[#B4C0CE] md:block">
            Seguimiento comercial, correlativos legibles y prendas con instantánea de precios y medidas.
          </p>
        </div>

        <Button asChild variant="outline" className="h-11 shrink-0">
          <Link to="/cotizaciones">Ir a cotizaciones</Link>
        </Button>
      </section>

      {errorMessage && (
        <p
          role="alert"
          className="rounded-xl border border-[#BA1A1A]/40 bg-[#FFDAD6]/60 px-4 py-3 text-sm text-[#410002] dark:border-[#FFB4AB]/40 dark:bg-[#93000A]/40 dark:text-[#FFDAD6]"
        >
          {errorMessage}
        </p>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void cargarPedidos(query, estadoFiltro);
        }}
        className="flex flex-col gap-3 sm:flex-row sm:items-center"
      >
        <div className="relative flex flex-1 items-center">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 h-5 w-5 text-[#4B463E] dark:text-[#B4C0CE]"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por correlativo (PED-...) o cliente…"
            className="h-11 rounded-[10px] pl-11"
          />
        </div>
        <Select
          value={estadoFiltro || "ALL"}
          onValueChange={(value) => {
            const val = value === "ALL" ? "" : (value as EstadoPedido);
            setEstadoFiltro(val);
            void cargarPedidos(query, val);
          }}
        >
          <SelectTrigger aria-label="Filtrar pedidos por estado" className="sm:w-52">
            <SelectValue placeholder="Todos los estados" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Todos los estados</SelectItem>
            <SelectItem value="Confirmado">Confirmado</SelectItem>
            <SelectItem value="EnProduccion">En producción</SelectItem>
            <SelectItem value="Terminado">Terminado</SelectItem>
            <SelectItem value="Entregado">Entregado</SelectItem>
            <SelectItem value="Cancelado">Cancelado</SelectItem>
          </SelectContent>
        </Select>
        <Button type="submit" className="h-11 px-6">
          Buscar
        </Button>
      </form>

      {isLoading ? (
        <div role="status" aria-live="polite" className="flex items-center gap-2 text-sm text-[#4B463E] dark:text-[#B4C0CE]">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Cargando pedidos...</span>
        </div>
      ) : pedidos.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="Sin pedidos confirmados"
          description="Aún no hay pedidos registrados con este criterio. Convierte una cotización aceptada para generar el primer pedido."
          action={
            <Button asChild variant="outline">
              <Link to="/cotizaciones">Ir a cotizaciones</Link>
            </Button>
          }
        />
      ) : (
        <section className="animate-atelier-stagger grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {pedidos.map((pedido) => (
            <Link
              key={pedido.id}
              to={`/pedidos/${pedido.id}`}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#CDC6BA]/60 bg-white p-5 shadow-[0_12px_28px_-16px_rgba(20,35,52,0.10)] transition-all hover:border-[#142334]/40 active:scale-[0.98] dark:border-[#2B3B4E]/60 dark:bg-[#111C2B] dark:hover:border-[#EEBD8E]/50"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F5EDE1] text-[#142334] dark:bg-[#162436] dark:text-[#D4E4FB]">
                    <ClipboardList className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.06em] tabular-nums text-[#7C5730] dark:text-[#EEBD8E]">
                      {pedido.correlativo}
                    </p>
                    <h2 className="truncate text-base font-semibold text-[#1E1B14] dark:text-[#EDF2F7]">
                      {pedido.clienteNombre}
                    </h2>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 shrink-0 text-[#4B463E] dark:text-[#B4C0CE]" />
              </div>

              <div className="flex flex-col gap-2 border-t border-[#CDC6BA]/40 pt-3 dark:border-[#2B3B4E]/40">
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className={ESTADO_PEDIDO_BADGE[pedido.estado]}>
                    {pedido.estado}
                  </Badge>
                  <span className="text-base font-semibold tabular-nums text-[#1E1B14] dark:text-[#EDF2F7]">
                    ${pedido.totalAcordado.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Calendar className="h-3.5 w-3.5" />
                    Entrega: {new Date(pedido.fechaPrometida).toLocaleDateString()}
                  </span>
                  <span className="tabular-nums">{pedido.cantidadPrendas} prenda(s)</span>
                </div>
              </div>
            </Link>
          ))}
        </section>
      )}
    </div>
  );
};

export default PedidosPage;
