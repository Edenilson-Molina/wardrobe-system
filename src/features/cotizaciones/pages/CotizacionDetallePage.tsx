import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  FileText,
  Loader2,
  Printer,
  Send,
  XCircle,
} from "lucide-react";

import {
  AlternatingTimeline,
  TimelineStepItem,
} from "@/components/shared/AlternatingTimeline";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getTiposPrendaService } from "@/features/catalogo/services/catalogo.services";
import { TipoPrendaResponse } from "@/features/catalogo/types/catalogo.interface";
import { getClienteByIdService } from "@/features/clientes/services/clientes.services";
import { ClienteDetalle } from "@/features/clientes/types/clientes.interface";
import { getApiErrorMessage } from "@/utils/apiError";
import {
  ConvertirFormValues,
  ConvertirPedidoCard,
} from "../components/ConvertirPedidoCard";
import { CotizacionPrendaCard } from "../components/CotizacionPrendaCard";
import { RechazarCotizacionDialog } from "../components/RechazarCotizacionDialog";
import { TomarMedidasModal } from "../components/TomarMedidasModal";
import {
  cambiarEstadoCotizacionService,
  convertirCotizacionAPedidoService,
  getCotizacionByIdService,
} from "../services/cotizaciones.services";
import {
  CotizacionCompletaResponse,
  CotizacionDetalleItemResponse,
  EstadoCotizacion,
} from "../types/cotizaciones.interface";

const ESTADO_BADGE_MAP: Record<EstadoCotizacion, string> = {
  Borrador:
    "border-[#CDC6BA] bg-white text-[#1E1B14] shadow-xs dark:border-[#2B3B4E] dark:bg-[#1E2E42] dark:text-[#EDF2F7]",
  Enviada:
    "border-[#B4885D]/50 bg-[#FFEEE0] text-[#472A06] dark:border-[#EEBD8E]/40 dark:bg-[#332414] dark:text-[#FFDCBD]",
  Aceptada:
    "border-[#1F6E43]/40 bg-[#1F6E43]/10 text-[#1F6E43] dark:border-[#3DA86E]/40 dark:bg-[#1F6E43]/20 dark:text-[#7CE0A6]",
  Rechazada:
    "border-[#BA1A1A]/40 bg-[#FFDAD6] text-[#410002] dark:border-[#FFB4AB]/40 dark:bg-[#93000A]/50 dark:text-[#FFDAD6]",
  Vencida:
    "border-[#74777D]/40 bg-[#EFE7DB] text-[#4B463E] dark:border-[#2B3B4E] dark:bg-[#1E2F45] dark:text-[#B4C0CE]",
};

const COTIZACION_STEPS_BASE: Omit<TimelineStepItem, "date">[] = [
  {
    key: "Borrador",
    code: "01",
    label: "Borrador",
    description: "Cotización creada con cálculo de prendas.",
    icon: FileText,
  },
  {
    key: "Enviada",
    code: "02",
    label: "Enviada",
    description: "Propuesta compartida con el cliente.",
    icon: Send,
  },
  {
    key: "Aceptada",
    code: "03",
    label: "Aceptada",
    description: "Aprobada por el cliente para confirmar.",
    icon: CheckCircle2,
  },
  {
    key: "Convertida",
    code: "04",
    label: "En pedido",
    description: "Convertida en pedido confirmado de taller.",
    icon: ClipboardList,
  },
];

const CotizacionDetallePage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [cotizacion, setCotizacion] = useState<CotizacionCompletaResponse | null>(null);
  const [clienteDetalle, setClienteDetalle] = useState<ClienteDetalle | null>(null);
  const [tiposPrenda, setTiposPrenda] = useState<TipoPrendaResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [showRechazarDialog, setShowRechazarDialog] = useState(false);
  const [medidaTarget, setMedidaTarget] = useState<CotizacionDetalleItemResponse | null>(null);

  useEffect(() => {
    const cargar = async () => {
      if (!id) return;
      try {
        setIsLoading(true);
        setErrorMessage("");
        const { data } = await getCotizacionByIdService(id);
        setCotizacion(data);

        const [clienteRes, tiposRes] = await Promise.all([
          getClienteByIdService(data.clienteId),
          getTiposPrendaService(),
        ]);
        setClienteDetalle(clienteRes.data);
        setTiposPrenda(tiposRes.data);
      } catch (error) {
        console.error("Error cargando cotización:", error);
        setErrorMessage("No fue posible cargar la cotización.");
      } finally {
        setIsLoading(false);
      }
    };
    void cargar();
  }, [id]);

  const cambiarEstado = async (nuevoEstado: EstadoCotizacion) => {
    if (!cotizacion) return;
    try {
      setIsUpdating(true);
      setErrorMessage("");
      const { data } = await cambiarEstadoCotizacionService(cotizacion.id, nuevoEstado);
      setCotizacion(data);
    } catch (error) {
      console.error("Error cambiando estado:", error);
      setErrorMessage("No fue posible actualizar el estado de la cotización.");
    } finally {
      setIsUpdating(false);
    }
  };

  const onConvertirSubmit = async (values: ConvertirFormValues) => {
    if (!cotizacion) return;
    try {
      setIsUpdating(true);
      setErrorMessage("");
      const { data } = await convertirCotizacionAPedidoService(cotizacion.id, {
        fechaPrometida: new Date(`${values.fechaPrometida}T18:00:00Z`).toISOString(),
        anticipoAcordado: Number(values.anticipo) || 0,
        observaciones: values.obsPedido?.trim() || null,
      });
      navigate(`/pedidos/${data.id}`);
    } catch (error: unknown) {
      console.error("Error convirtiendo a pedido:", error);
      setErrorMessage(
        getApiErrorMessage(error, "No fue posible convertir la cotización en pedido.")
      );
    } finally {
      setIsUpdating(false);
    }
  };

  const getUltimaMedida = (destinatarioId: string, tipoPrendaId: string) => {
    const dest = clienteDetalle?.destinatarios.find((d) => d.id === destinatarioId);
    return dest?.medidas.find((m) => m.tipoPrendaId === tipoPrendaId) ?? null;
  };

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 py-8 text-sm text-[#4B463E] dark:text-[#B4C0CE]">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span>Cargando cotización...</span>
      </div>
    );
  }

  if (!cotizacion) {
    return (
      <p className="text-sm text-[#4B463E] dark:text-[#B4C0CE]">
        Cotización no encontrada.
      </p>
    );
  }

  const showTimeline =
    cotizacion.estado !== "Rechazada" && cotizacion.estado !== "Vencida";
  const currentStepIndex = cotizacion.pedidoConvertidoId
    ? 3
    : COTIZACION_STEPS_BASE.findIndex((s) => s.key === cotizacion.estado);
  const timelineSteps: TimelineStepItem[] = COTIZACION_STEPS_BASE.map((step, index) => ({
    ...step,
    date: index === 0 ? new Date(cotizacion.fechaCreacion).toLocaleDateString() : null,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div className="print:hidden">
        <Link
          to="/cotizaciones"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7C5730] hover:underline dark:text-[#EEBD8E]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver a cotizaciones
        </Link>
      </div>

      <section className="flex flex-col justify-between gap-4 border-b border-[#CDC6BA]/60 pb-5 dark:border-[#2B3B4E]/50 md:flex-row md:items-end">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] tabular-nums text-[#7C5730] dark:text-[#EEBD8E]">
              {cotizacion.correlativo}
            </span>
            <Badge variant="outline" className={ESTADO_BADGE_MAP[cotizacion.estado]}>
              {cotizacion.estado}
            </Badge>
          </div>
          <h1 className="font-['Crimson_Pro',serif] text-3xl font-semibold text-[#254D70] dark:text-[#EDF2F7]">
            <Link to={`/clientes/${cotizacion.clienteId}`} className="hover:underline">
              {cotizacion.clienteNombre}
            </Link>
          </h1>
          <p className="text-xs text-[#4B463E] dark:text-[#B4C0CE]">
            Margen sobre materiales: {cotizacion.margenMaterialesPorcentaje}% ·{" "}
            {cotizacion.clienteAutorizadoSinAnticipo
              ? "Autorizado sin anticipo"
              : "Requiere anticipo"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          {!cotizacion.pedidoConvertidoId && (
            <>
              {cotizacion.estado === "Borrador" && (
                <Button
                  variant="outline"
                  disabled={isUpdating}
                  onClick={() => void cambiarEstado("Enviada")}
                >
                  <Send className="h-4 w-4" />
                  Marcar enviada
                </Button>
              )}
              {(cotizacion.estado === "Borrador" || cotizacion.estado === "Enviada") && (
                <>
                  <Button
                    disabled={isUpdating}
                    onClick={() => void cambiarEstado("Aceptada")}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Aceptar
                  </Button>
                  <Button
                    variant="destructive"
                    disabled={isUpdating}
                    onClick={() => setShowRechazarDialog(true)}
                  >
                    <XCircle className="h-4 w-4" />
                    Rechazar
                  </Button>
                </>
              )}
            </>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={() => window.print()}
            className="gap-2"
          >
            <Printer className="h-4 w-4" />
            Imprimir
          </Button>
        </div>
      </section>

      <ErrorBanner message={errorMessage} onDismiss={() => setErrorMessage("")} />

      {cotizacion.pedidoConvertidoId && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1F6E43]/40 bg-[#1F6E43]/10 p-4 dark:bg-[#1F6E43]/20 print:hidden">
          <span className="text-sm font-medium text-[#1F6E43] dark:text-[#7CE0A6]">
            Esta cotización ya fue convertida en un pedido confirmado.
          </span>
          <Button asChild size="sm">
            <Link to={`/pedidos/${cotizacion.pedidoConvertidoId}`}>Ver pedido</Link>
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {showTimeline && (
          <AlternatingTimeline
            ariaLabel="Etapa de la cotización"
            steps={timelineSteps}
            currentStepIndex={currentStepIndex}
            className="order-2 lg:order-1 lg:col-span-8"
          />
        )}

        <Card
          className={`order-1 lg:order-2 ${
            showTimeline ? "lg:col-span-4" : "lg:col-span-5"
          }`}
        >
          <CardHeader className="pb-3">
            <CardDescription className="text-xs font-semibold uppercase tracking-[0.06em] text-[#7C5730] dark:text-[#EEBD8E]">
              Resumen económico
            </CardDescription>
            <CardTitle className="font-['Crimson_Pro',serif] text-3xl font-semibold tabular-nums text-[#1E1B14] dark:text-[#EDF2F7]">
              ${cotizacion.totalCotizado.toFixed(2)}
            </CardTitle>
            <CardDescription>Total cotizado</CardDescription>
          </CardHeader>

          <CardContent className="space-y-3">
            <dl className="divide-y divide-[#CDC6BA]/50 border-t border-[#CDC6BA]/50 text-sm dark:divide-[#2B3B4E]/50 dark:border-[#2B3B4E]/50">
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-[#4B463E] dark:text-[#B4C0CE]">Mano de obra</dt>
                <dd className="font-semibold tabular-nums text-[#1E1B14] dark:text-[#EDF2F7]">
                  ${cotizacion.totalManoObra.toFixed(2)}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-[#4B463E] dark:text-[#B4C0CE]">
                  Materiales al cliente
                </dt>
                <dd className="font-semibold tabular-nums text-[#7C5730] dark:text-[#EEBD8E]">
                  ${cotizacion.totalMaterialesCliente.toFixed(2)}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-[#4B463E] dark:text-[#B4C0CE]">
                  Margen de materiales
                </dt>
                <dd className="font-semibold tabular-nums text-[#1E1B14] dark:text-[#EDF2F7]">
                  {cotizacion.margenMaterialesPorcentaje}%
                </dd>
              </div>
            </dl>

            {cotizacion.observaciones && (
              <p className="whitespace-pre-line rounded-xl border border-[#CDC6BA]/60 border-l-4 border-l-[#B4885D] bg-[#FBF3E6]/60 p-3 text-xs leading-relaxed text-[#4B463E] dark:border-[#2B3B4E] dark:border-l-[#EEBD8E] dark:bg-[#162436] dark:text-[#B4C0CE]">
                {cotizacion.observaciones}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <section className="space-y-4">
        <h2 className="font-['Crimson_Pro',serif] text-2xl font-semibold text-[#1E1B14] dark:text-[#EDF2F7]">
          Prendas cotizadas ({cotizacion.detalles.length})
        </h2>

        <div
          className={
            cotizacion.detalles.length === 1
              ? "grid max-w-2xl grid-cols-1 gap-4"
              : "grid grid-cols-1 gap-4 md:grid-cols-2"
          }
        >
          {cotizacion.detalles.map((item) => {
            const tipoCatalogo = tiposPrenda.find((t) => t.id === item.tipoPrendaId);
            return (
              <CotizacionPrendaCard
                key={item.id}
                item={item}
                genero={tipoCatalogo?.genero}
                showMedidasStatus={!cotizacion.pedidoConvertidoId && Boolean(clienteDetalle)}
                tieneMedida={Boolean(getUltimaMedida(item.destinatarioId, item.tipoPrendaId))}
                estadoCotizacion={cotizacion.estado}
                onTomarMedidas={setMedidaTarget}
              />
            );
          })}
        </div>
      </section>

      {cotizacion.estado === "Aceptada" && !cotizacion.pedidoConvertidoId && (
        <ConvertirPedidoCard
          cotizacion={cotizacion}
          isUpdating={isUpdating}
          getUltimaMedida={getUltimaMedida}
          onTomarMedidas={setMedidaTarget}
          onSubmit={onConvertirSubmit}
        />
      )}

      <TomarMedidasModal
        clienteId={cotizacion.clienteId}
        target={medidaTarget}
        tipoPrenda={tiposPrenda.find((t) => t.id === medidaTarget?.tipoPrendaId)}
        medidaExistente={
          medidaTarget
            ? getUltimaMedida(medidaTarget.destinatarioId, medidaTarget.tipoPrendaId)
            : null
        }
        onClose={() => setMedidaTarget(null)}
        onSaved={(destinatarioId, medida) =>
          setClienteDetalle((prev) =>
            prev
              ? {
                  ...prev,
                  destinatarios: prev.destinatarios.map((d) =>
                    d.id === destinatarioId
                      ? { ...d, medidas: [medida, ...d.medidas] }
                      : d
                  ),
                }
              : prev
          )
        }
      />

      <RechazarCotizacionDialog
        open={showRechazarDialog}
        onOpenChange={setShowRechazarDialog}
        correlativo={cotizacion.correlativo}
        clienteNombre={cotizacion.clienteNombre}
        isUpdating={isUpdating}
        onConfirm={() => cambiarEstado("Rechazada")}
      />
    </div>
  );
};

export default CotizacionDetallePage;
