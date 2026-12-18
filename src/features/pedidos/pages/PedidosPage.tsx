import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Calendar,
  ChevronRight,
  ClipboardList,
  Eye,
  MoreVertical,
  Scissors,
  Search,
} from "lucide-react";

import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { GarmentIcon } from "@/components/shared/GarmentIcon";
import { ViewToggle } from "@/components/shared/ViewToggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { parsePrendaNombre } from "@/lib/utils";
import {
  getPedidoByIdService,
  listPedidosService,
} from "../services/pedidos.services";
import {
  EstadoPedido,
  PedidoDetalleResponse,
  PedidoResumenResponse,
} from "../types/pedidos.interface";

const ESTADO_PEDIDO_BADGE: Record<EstadoPedido, string> = {
  Confirmado:
    "border-[#B4885D]/50 bg-[#FFEEE0] text-[#472A06] dark:border-[#EEBD8E]/40 dark:bg-[#332414] dark:text-[#FFDCBD]",
  EnProduccion:
    "border-[#264363]/40 bg-[#EAF1FF] text-[#142334] dark:border-[#D4E4FB]/30 dark:bg-[#1E2F45] dark:text-[#D4E4FB]",
  Terminado:
    "border-[#1F6E43]/40 bg-[#1F6E43]/10 text-[#1F6E43] dark:border-[#3DA86E]/40 dark:bg-[#1F6E43]/20 dark:text-[#7CE0A6]",
  Entregado:
    "border-[#1F6E43]/40 bg-[#1F6E43]/15 text-[#1F6E43] dark:border-[#3DA86E]/40 dark:bg-[#1F6E43]/25 dark:text-[#7CE0A6]",
  Cancelado:
    "border-[#BA1A1A]/40 bg-[#FFDAD6] text-[#410002] dark:border-[#FFB4AB]/40 dark:bg-[#93000A]/50 dark:text-[#FFDAD6]",
};

const PedidosPage = () => {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";

  const [pedidos, setPedidos] = useState<PedidoResumenResponse[]>([]);
  const [query, setQuery] = useState(initialQuery);
  const [estadoFiltro, setEstadoFiltro] = useState<EstadoPedido | "ALL">("ALL");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [quickPedido, setQuickPedido] = useState<PedidoDetalleResponse | null>(null);
  const [isLoadingQuick, setIsLoadingQuick] = useState(false);

  const cargarPedidos = async (
    search?: string,
    estado: EstadoPedido | "ALL" = estadoFiltro
  ) => {
    try {
      setIsLoading(true);
      setErrorMessage("");
      const { data } = await listPedidosService({
        q: search?.trim() || undefined,
        estado: estado === "ALL" ? undefined : estado,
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
    const qParam = searchParams.get("q") ?? "";
    setQuery(qParam);
    void cargarPedidos(qParam || undefined, estadoFiltro);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const abrirVistaRapida = async (id: string) => {
    try {
      setIsLoadingQuick(true);
      const { data } = await getPedidoByIdService(id);
      setQuickPedido(data);
    } catch (error) {
      console.error("Error cargando vista rápida:", error);
      setErrorMessage("No fue posible abrir la vista rápida del pedido.");
    } finally {
      setIsLoadingQuick(false);
    }
  };

  const quickPct =
    quickPedido && quickPedido.totalAcordado > 0
      ? Math.min(100, Math.round((quickPedido.anticipoAcordado / quickPedido.totalAcordado) * 100))
      : 0;

  return (
    <div className="flex flex-col gap-6">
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
          <h1 className="font-['Crimson_Pro',serif] text-[28px] font-semibold leading-tight tracking-tight text-[#254D70] dark:text-[#EDF2F7] lg:text-[34px]">
            Pedidos
          </h1>
          <p className="hidden max-w-prose text-sm text-[#4B463E] dark:text-[#B4C0CE] md:block">
            Seguimiento comercial, correlativos legibles y prendas con instantánea de precios y medidas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" className="h-11 shrink-0 gap-2">
            <Link to="/produccion">
              <Scissors className="h-4 w-4" />
              Tablero de taller
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-11 shrink-0">
            <Link to="/cotizaciones">Ir a cotizaciones</Link>
          </Button>
        </div>
      </section>

      <ErrorBanner message={errorMessage} onDismiss={() => setErrorMessage("")} />

      {/* Buscador, filtro de estado y selector de vista */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void cargarPedidos(query, estadoFiltro);
        }}
        className="flex flex-col gap-3 md:flex-row md:items-center"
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
          value={estadoFiltro}
          onValueChange={(value) => {
            const next = value as EstadoPedido | "ALL";
            setEstadoFiltro(next);
            void cargarPedidos(query, next);
          }}
        >
          <SelectTrigger aria-label="Filtrar pedidos por estado" className="md:w-52">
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

        <ViewToggle value={viewMode} onChange={setViewMode} />
      </form>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="space-y-4 rounded-2xl border border-[#CDC6BA]/60 bg-white p-5 dark:border-[#2B3B4E]/60 dark:bg-[#111C2B]"
            >
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-4 w-40" />
                </div>
              </div>
              <Skeleton className="h-px w-full" />
              <div className="flex justify-between">
                <Skeleton className="h-5 w-24 rounded-full" />
                <Skeleton className="h-5 w-16" />
              </div>
            </div>
          ))}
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
      ) : viewMode === "table" ? (
        <div className="hidden overflow-hidden rounded-2xl border border-[#CDC6BA]/60 bg-white shadow-[0_12px_28px_-16px_rgba(20,35,52,0.10)] dark:border-[#2B3B4E]/60 dark:bg-[#111C2B] md:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Correlativo</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Entrega</TableHead>
                <TableHead className="text-right">Prendas</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {pedidos.map((pedido) => (
                <TableRow key={pedido.id}>
                  <TableCell className="font-semibold tabular-nums text-[#7C5730] dark:text-[#EEBD8E]">
                    <Link to={`/pedidos/${pedido.id}`} className="hover:underline">
                      {pedido.correlativo}
                    </Link>
                  </TableCell>
                  <TableCell className="font-medium">{pedido.clienteNombre}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={ESTADO_PEDIDO_BADGE[pedido.estado]}>
                      {pedido.estado}
                    </Badge>
                  </TableCell>
                  <TableCell className="tabular-nums text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                    {new Date(pedido.fechaPrometida).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {pedido.cantidadPrendas}
                  </TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">
                    ${pedido.totalAcordado.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label="Acciones">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => void abrirVistaRapida(pedido.id)}>
                          <Eye className="mr-2 h-4 w-4" />
                          Vista rápida
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link to={`/pedidos/${pedido.id}`}>Abrir ficha completa</Link>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <section className="animate-atelier-stagger grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {pedidos.map((pedido) => (
            <div
              key={pedido.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#CDC6BA]/60 bg-white p-5 shadow-[0_12px_28px_-16px_rgba(20,35,52,0.10)] transition-all hover:border-[#142334]/40 dark:border-[#2B3B4E]/60 dark:bg-[#111C2B] dark:hover:border-[#EEBD8E]/50"
            >
              <div className="flex items-start justify-between gap-2">
                <Link
                  to={`/pedidos/${pedido.id}`}
                  className="flex min-w-0 flex-1 items-center gap-3"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F5EDE1] text-[#142334] dark:bg-[#162436] dark:text-[#D4E4FB]">
                    <ClipboardList className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.06em] tabular-nums text-[#7C5730] dark:text-[#EEBD8E]">
                      {pedido.correlativo}
                    </p>
                    <h2 className="truncate text-base font-semibold text-[#254D70] dark:text-[#EDF2F7]">
                      {pedido.clienteNombre}
                    </h2>
                  </div>
                </Link>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Acciones para ${pedido.correlativo}`}
                      className="h-8 w-8 shrink-0"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => void abrirVistaRapida(pedido.id)}>
                      <Eye className="mr-2 h-4 w-4" />
                      Vista rápida
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to={`/pedidos/${pedido.id}`}>Ver ficha completa</Link>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <Link
                to={`/pedidos/${pedido.id}`}
                className="flex flex-col gap-2 border-t border-[#CDC6BA]/40 pt-3 dark:border-[#2B3B4E]/40"
              >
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
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    {pedido.cantidadPrendas} prenda(s)
                    <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            </div>
          ))}
        </section>
      )}

      {/* Panel lateral de vista rápida */}
      <Sheet open={Boolean(quickPedido) || isLoadingQuick} onOpenChange={(open) => !open && setQuickPedido(null)}>
        <SheetContent className="w-full overflow-y-auto bg-white dark:bg-[#111C2B] sm:max-w-md">
          {isLoadingQuick || !quickPedido ? (
            <div className="space-y-4 pt-6">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-8 w-48" />
              <Skeleton className="h-24 w-full rounded-xl" />
            </div>
          ) : (
            <div className="space-y-6 pt-2">
              <SheetHeader>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.08em] tabular-nums text-[#7C5730] dark:text-[#EEBD8E]">
                    {quickPedido.correlativo}
                  </span>
                  <Badge variant="outline" className={ESTADO_PEDIDO_BADGE[quickPedido.estado]}>
                    {quickPedido.estado}
                  </Badge>
                </div>
                <SheetTitle className="font-['Crimson_Pro',serif] text-2xl">
                  {quickPedido.clienteNombre}
                </SheetTitle>
                <SheetDescription>
                  Entrega prometida: {new Date(quickPedido.fechaPrometida).toLocaleDateString()}
                </SheetDescription>
              </SheetHeader>

              <div className="space-y-2 rounded-xl border border-[#CDC6BA]/60 bg-[#FBF3E6]/60 p-4 dark:border-[#2B3B4E] dark:bg-[#162436]">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span>Anticipo cubierto ({quickPct}%)</span>
                  <span className="tabular-nums">
                    ${quickPedido.anticipoAcordado.toFixed(2)} / ${quickPedido.totalAcordado.toFixed(2)}
                  </span>
                </div>
                <Progress value={quickPct} />
              </div>

              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#4B463E] dark:text-[#B4C0CE]">
                  Prendas ({quickPedido.prendas.length})
                </h3>
                {quickPedido.prendas.map((p, idx) => {
                  const { nombre, genero } = parsePrendaNombre(
                    p.nombreTipoPrendaSnapshot
                  );
                  return (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-xl border border-[#CDC6BA]/60 px-3.5 py-2.5 dark:border-[#2B3B4E]"
                  >
                    <div className="flex items-center gap-2.5">
                      <GarmentIcon
                        codigoOrNombre={p.nombreTipoPrendaSnapshot}
                        className="h-4 w-4 text-[#7C5730] dark:text-[#EEBD8E]"
                      />
                      <div>
                        <p className="text-sm font-medium">
                          #{idx + 1} · {nombre}
                          {genero ? ` · ${genero}` : ""}
                        </p>
                        <p className="text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                          {p.nombreDestinatarioSnapshot}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold tabular-nums">
                      ${p.precioTotalAcordado.toFixed(2)}
                    </span>
                  </div>
                  );
                })}
              </div>

              <Button asChild className="w-full">
                <Link to={`/pedidos/${quickPedido.id}`}>Abrir ficha completa</Link>
              </Button>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default PedidosPage;
