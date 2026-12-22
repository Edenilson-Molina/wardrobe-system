import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  ClipboardCheck,
  FileDown,
  Loader2,
  MessageSquareText,
  MoreVertical,
  PackageCheck,
  Scissors,
  Send,
  ShoppingBag,
  Truck,
} from "lucide-react";

import { PERMISSIONS } from "@/constants/permissions";
import { useSessionStore } from "@/store/session.store";
import {
  AlternatingTimeline,
  TimelineStepItem,
} from "@/components/shared/AlternatingTimeline";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getApiErrorMessage } from "@/utils/apiError";
import { MaterialesPedidoDialog } from "../components/MaterialesPedidoDialog";
import { NotificarClienteDialog } from "../components/NotificarClienteDialog";
import { ObservacionesPedidoDialog } from "../components/ObservacionesPedidoDialog";
import { PagosPedidoDialog } from "../components/PagosPedidoDialog";
import { PedidoPrendaCard } from "../components/PedidoPrendaCard";
import { PedidoResumenCard } from "../components/PedidoResumenCard";
import { RegistrarEntregaDialog } from "../components/RegistrarEntregaDialog";
import { ProduccionPedidoDialog } from "@/features/produccion/components/ProduccionPedidoDialog";
import {
  downloadFichaPedidoPdfService,
  getPedidoByIdService,
  habilitarProduccionPedidoService,
} from "../services/pedidos.services";
import { EstadoPedido, PedidoDetalleResponse } from "../types/pedidos.interface";

const PEDIDO_STEPS_BASE: Omit<TimelineStepItem, "date">[] = [
  {
    key: "Confirmado",
    code: "01",
    label: "Confirmado",
    description: "Pedido registrado con precios y medidas congeladas.",
    icon: ClipboardCheck,
  },
  {
    key: "EnProduccion",
    code: "02",
    label: "En producción",
    description: "Prendas habilitadas en mesa de corte y confección.",
    icon: Scissors,
  },
  {
    key: "Terminado",
    code: "03",
    label: "Terminado",
    description: "Confección finalizada y lista para entrega.",
    icon: PackageCheck,
  },
  {
    key: "Entregado",
    code: "04",
    label: "Entregado",
    description: "Orden entregada al cliente sin saldo pendiente.",
    icon: Truck,
  },
];

const getEntregaUrgencia = (fechaPrometidaIso: string, estado: EstadoPedido) => {
  if (estado === "Entregado" || estado === "Cancelado") return null;

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const prometida = new Date(fechaPrometidaIso);
  prometida.setHours(0, 0, 0, 0);

  const diffDays = Math.round(
    (prometida.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays < 0) {
    return {
      label: `Atrasado ${Math.abs(diffDays)}d`,
      className:
        "border-[#BA1A1A]/40 bg-[#FFDAD6] text-[#410002] dark:border-[#FFB4AB]/40 dark:bg-[#93000A]/50 dark:text-[#FFDAD6]",
    };
  }
  if (diffDays === 0) {
    return {
      label: "Entrega hoy",
      className:
        "border-[#B4885D]/60 bg-[#FFEEE0] text-[#472A06] dark:border-[#EEBD8E]/50 dark:bg-[#332414] dark:text-[#FFDCBD]",
    };
  }
  if (diffDays <= 2) {
    return {
      label: `En ${diffDays} ${diffDays === 1 ? "día" : "días"}`,
      className:
        "border-[#B4885D]/60 bg-[#FFEEE0] text-[#472A06] dark:border-[#EEBD8E]/50 dark:bg-[#332414] dark:text-[#FFDCBD]",
    };
  }
  return {
    label: `En ${diffDays} días`,
    className:
      "border-[#1F6E43]/40 bg-[#1F6E43]/10 text-[#1F6E43] dark:border-[#3DA86E]/40 dark:bg-[#1F6E43]/20 dark:text-[#7CE0A6]",
  };
};

const PedidoDetallePage = () => {
  const { id } = useParams<{ id: string }>();
  const [pedido, setPedido] = useState<PedidoDetalleResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [showObsDialog, setShowObsDialog] = useState(false);
  const [showPagosDialog, setShowPagosDialog] = useState(false);
  const [showMaterialesDialog, setShowMaterialesDialog] = useState(false);
  const [showProduccionDialog, setShowProduccionDialog] = useState(false);
  const [showEntregarDialog, setShowEntregarDialog] = useState(false);
  const [showNotificarDialog, setShowNotificarDialog] = useState(false);
  const [isHabilitando, setIsHabilitando] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const canEntregar = useSessionStore((state) =>
    state.hasPermission(PERMISSIONS.ENTREGAS_REGISTRAR)
  );

  const cargarPedido = useCallback(async (silent = false) => {
    if (!id) return;
    try {
      if (!silent) setIsLoading(true);
      setErrorMessage("");
      const { data } = await getPedidoByIdService(id);
      setPedido(data);
    } catch (error) {
      console.error("Error cargando pedido:", error);
      setErrorMessage("No fue posible cargar el detalle del pedido.");
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void cargarPedido();
  }, [cargarPedido]);

  const handleDescargarFichaPdf = async () => {
    if (!pedido || isDownloadingPdf) return;
    try {
      setIsDownloadingPdf(true);
      setActionError("");
      const { data } = await downloadFichaPedidoPdfService(pedido.id);
      const url = URL.createObjectURL(data);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Ficha-${pedido.correlativo}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      setActionError(
        getApiErrorMessage(
          error,
          "No fue posible generar la ficha PDF del pedido."
        )
      );
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleHabilitarProduccion = async () => {
    if (!pedido) return;
    try {
      setIsHabilitando(true);
      setActionError("");
      const { data } = await habilitarProduccionPedidoService(pedido.id);
      setPedido(data);
    } catch (error) {
      setActionError(
        getApiErrorMessage(
          error,
          "No fue posible habilitar el pedido a producción."
        )
      );
    } finally {
      setIsHabilitando(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 py-8 text-sm text-[#4B463E] dark:text-[#B4C0CE]">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span>Cargando pedido...</span>
      </div>
    );
  }

  if (errorMessage || !pedido) {
    return (
      <p className="text-sm text-[#BA1A1A] dark:text-[#FFB4AB]">
        {errorMessage || "Pedido no encontrado."}
      </p>
    );
  }

  const totalPagado = pedido.totalPagado ?? 0;
  const saldoPendiente =
    pedido.saldoPendiente ?? Math.max(0, pedido.totalAcordado - totalPagado);
  const porcentajePagado =
    pedido.totalAcordado > 0
      ? Math.min(100, Math.round((totalPagado / pedido.totalAcordado) * 100))
      : 0;
  const currentStepIndex = PEDIDO_STEPS_BASE.findIndex((s) => s.key === pedido.estado);
  const timelineSteps: TimelineStepItem[] = PEDIDO_STEPS_BASE.map((step, index) => ({
    ...step,
    date:
      index === 0
        ? new Date(pedido.fechaCreacion).toLocaleDateString()
        : index === PEDIDO_STEPS_BASE.length - 1
          ? new Date(pedido.fechaPrometida).toLocaleDateString()
          : null,
  }));
  const urgencia = getEntregaUrgencia(pedido.fechaPrometida, pedido.estado);
  const notasSeguimiento = pedido.notasSeguimiento ?? [];
  const totalNotas = (pedido.observaciones ? 1 : 0) + notasSeguimiento.length;

  return (
    <div className="flex flex-col gap-6">
      <div className="print:hidden">
        <Link
          to="/pedidos"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7C5730] hover:underline dark:text-[#EEBD8E]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver a pedidos
        </Link>
      </div>

      <section className="flex flex-col justify-between gap-4 border-b border-[#CDC6BA]/60 pb-5 dark:border-[#2B3B4E]/50 md:flex-row md:items-end">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] tabular-nums text-[#7C5730] dark:text-[#EEBD8E]">
              {pedido.correlativo}
            </span>
            <Badge
              variant="outline"
              className="border-[#CDC6BA] bg-white text-[#1E1B14] shadow-xs dark:border-[#2B3B4E] dark:bg-[#1E2E42] dark:text-[#EDF2F7]"
            >
              {pedido.estado}
            </Badge>
          </div>
          <h1 className="font-['Crimson_Pro',serif] text-3xl font-semibold text-[#1E1B14] dark:text-[#EDF2F7]">
            <Link to={`/clientes/${pedido.clienteId}`} className="hover:underline">
              {pedido.clienteNombre}
            </Link>
          </h1>
          <div className="mt-1 inline-flex flex-wrap items-center gap-2 text-xs text-[#4B463E] dark:text-[#B4C0CE]">
            <Calendar className="h-3.5 w-3.5" />
            <span>
              Fecha prometida: {new Date(pedido.fechaPrometida).toLocaleDateString()}
            </span>
            {urgencia && (
              <Badge variant="outline" className={urgencia.className}>
                {urgencia.label}
              </Badge>
            )}
            {pedido.fechaEstimada &&
              new Date(pedido.fechaEstimada).toLocaleDateString() !==
                new Date(pedido.fechaPrometida).toLocaleDateString() && (
                <span>
                  · Estimada: {new Date(pedido.fechaEstimada).toLocaleDateString()}
                </span>
              )}
            {pedido.cotizacionId && (
              <>
                {" · "}
                <Link
                  to={`/cotizaciones/${pedido.cotizacionId}`}
                  className="font-medium text-[#7C5730] underline dark:text-[#EEBD8E] print:hidden"
                >
                  Ver cotización origen
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 print:hidden">
          {(pedido.estado === "EnProduccion" ||
            pedido.estado === "Terminado") && (
            <Button
              type="button"
              variant="default"
              onClick={() => setShowProduccionDialog(true)}
              className="h-10 shrink-0 gap-2"
            >
              <Scissors className="h-4 w-4" />
              Producción
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowNotificarDialog(true)}
            className="h-10 shrink-0 gap-2"
          >
            <Send className="h-4 w-4" />
            Notificar
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Más acciones del pedido"
                className="h-10 w-10 shrink-0"
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuItem onClick={() => setShowObsDialog(true)}>
                <MessageSquareText className="mr-2 h-4 w-4" />
                {totalNotas > 0
                  ? `Observaciones (${totalNotas})`
                  : "Agregar observación"}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setShowMaterialesDialog(true)}>
                <ShoppingBag className="mr-2 h-4 w-4" />
                Materiales
              </DropdownMenuItem>
              {(pedido.estado === "EnProduccion" ||
                pedido.estado === "Terminado") && (
                <DropdownMenuItem asChild>
                  <Link to="/produccion" className="flex items-center">
                    <Scissors className="mr-2 h-4 w-4" />
                    Ver en tablero
                  </Link>
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                disabled={isDownloadingPdf}
                onClick={() => void handleDescargarFichaPdf()}
              >
                {isDownloadingPdf ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <FileDown className="mr-2 h-4 w-4" />
                )}
                {isDownloadingPdf ? "Generando PDF..." : "Descargar ficha PDF"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </section>

      {actionError && <ErrorBanner message={actionError} />}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {pedido.estado !== "Cancelado" && (
          <AlternatingTimeline
            ariaLabel="Etapa del pedido"
            steps={timelineSteps}
            currentStepIndex={currentStepIndex}
            className="order-2 lg:order-1 lg:col-span-8"
          />
        )}

        <PedidoResumenCard
          estado={pedido.estado}
          totalAcordado={pedido.totalAcordado}
          anticipoAcordado={pedido.anticipoAcordado}
          totalPagado={totalPagado}
          saldoPendiente={saldoPendiente}
          porcentajePagado={porcentajePagado}
          clienteAutorizadoSinAnticipo={pedido.clienteAutorizadoSinAnticipo}
          puedeIniciarProduccion={pedido.puedeIniciarProduccion}
          puedeEntregarse={pedido.puedeEntregarse}
          canEntregar={canEntregar}
          fechaEntregaReal={pedido.fechaEntregaReal}
          recibidoPorNombre={pedido.recibidoPorNombre}
          isHabilitandoProduccion={isHabilitando}
          onOpenPagos={() => setShowPagosDialog(true)}
          onHabilitarProduccion={() => void handleHabilitarProduccion()}
          onOpenEntregar={() => setShowEntregarDialog(true)}
          className={`order-1 lg:order-2 ${
            pedido.estado !== "Cancelado" ? "lg:col-span-4" : "lg:col-span-5"
          }`}
        />
      </div>

      {/* Observaciones visibles solo al imprimir la ficha */}
      {(pedido.observaciones || notasSeguimiento.length > 0) && (
        <div className="hidden space-y-2 rounded-xl border border-[#CDC6BA] p-3 text-sm print:block">
          <p className="text-xs font-semibold uppercase">Observaciones del pedido</p>
          {pedido.observaciones && (
            <p className="whitespace-pre-line">{pedido.observaciones}</p>
          )}
          {notasSeguimiento.map((nota) => (
            <div key={nota.id} className="border-t border-[#CDC6BA]/60 pt-2">
              <p className="text-xs font-medium">
                {nota.autorNombre || "Taller"} ·{" "}
                {new Date(nota.fechaCreacion).toLocaleString()}
              </p>
              <p className="whitespace-pre-line">{nota.contenido}</p>
            </div>
          ))}
        </div>
      )}

      <section className="space-y-4">
        <h2 className="font-['Crimson_Pro',serif] text-2xl font-semibold text-[#1E1B14] dark:text-[#EDF2F7]">
          Prendas del pedido ({pedido.prendas.length})
        </h2>

        <div
          className={
            pedido.prendas.length === 1
              ? "grid max-w-2xl grid-cols-1 gap-4"
              : "grid grid-cols-1 gap-4 md:grid-cols-2"
          }
        >
          {pedido.prendas.map((prenda, idx) => (
            <PedidoPrendaCard key={prenda.id} prenda={prenda} index={idx} />
          ))}
        </div>
      </section>

      <ObservacionesPedidoDialog
        open={showObsDialog}
        onOpenChange={setShowObsDialog}
        pedidoId={pedido.id}
        correlativo={pedido.correlativo}
        clienteNombre={pedido.clienteNombre}
        observacionInicial={pedido.observaciones}
        notasSeguimiento={notasSeguimiento}
        onNotaAgregada={(nota) =>
          setPedido((prev) =>
            prev
              ? {
                  ...prev,
                  notasSeguimiento: [nota, ...(prev.notasSeguimiento ?? [])],
                }
              : prev
          )
        }
      />

      <PagosPedidoDialog
        open={showPagosDialog}
        onOpenChange={setShowPagosDialog}
        pedidoId={pedido.id}
        correlativo={pedido.correlativo}
        clienteNombre={pedido.clienteNombre}
        onUpdated={() => cargarPedido(true)}
      />

      <MaterialesPedidoDialog
        open={showMaterialesDialog}
        onOpenChange={setShowMaterialesDialog}
        pedidoId={pedido.id}
        correlativo={pedido.correlativo}
        prendas={pedido.prendas}
      />

      <ProduccionPedidoDialog
        open={showProduccionDialog}
        onOpenChange={setShowProduccionDialog}
        pedidoId={pedido.id}
        correlativo={pedido.correlativo}
        prendas={pedido.prendas}
        onUpdated={() => cargarPedido(true)}
      />

      <RegistrarEntregaDialog
        open={showEntregarDialog}
        onOpenChange={setShowEntregarDialog}
        pedido={pedido}
        onDelivered={(updated) => setPedido(updated)}
      />

      <NotificarClienteDialog
        open={showNotificarDialog}
        onOpenChange={setShowNotificarDialog}
        pedidoId={pedido.id}
      />
    </div>
  );
};

export default PedidoDetallePage;
