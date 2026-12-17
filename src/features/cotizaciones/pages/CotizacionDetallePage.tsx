import { FormEvent, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRightCircle,
  Check,
  CheckCircle2,
  ClipboardList,
  FileText,
  Loader2,
  Printer,
  Ruler,
  Send,
  XCircle,
} from "lucide-react";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { GarmentIcon } from "@/components/shared/GarmentIcon";
import { GeneroIcon } from "@/components/shared/GeneroIcon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getTiposPrendaService } from "@/features/catalogo/services/catalogo.services";
import { TipoPrendaResponse } from "@/features/catalogo/types/catalogo.interface";
import { getClienteByIdService, registrarMedidaService } from "@/features/clientes/services/clientes.services";
import { ClienteDetalle } from "@/features/clientes/types/clientes.interface";
import { parsePrendaNombre } from "@/lib/utils";
import { getApiErrorMessage } from "@/utils/apiError";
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

const COMPLEJIDAD_LABEL: Record<string, string> = {
  Basica: "Básica",
  Media: "Media",
  Alta: "Alta",
};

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

const COTIZACION_STEPS = [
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
] as const;

const calcularFechaMinimaInput = () => {
  const cursor = new Date();
  let habiles = 0;
  while (habiles < 3) {
    cursor.setDate(cursor.getDate() + 1);
    if (cursor.getDay() !== 0) {
      habiles++;
    }
  }
  return cursor.toISOString().slice(0, 10);
};

const convertirSchema = z.object({
  fechaPrometida: z.string().min(1, "Selecciona la fecha prometida."),
  anticipo: z
    .string()
    .trim()
    .min(1, "Ingresa el anticipo.")
    .refine(
      (v) => !Number.isNaN(Number(v)) && Number(v) >= 0,
      "El anticipo no puede ser negativo."
    ),
  obsPedido: z
    .string()
    .max(600, "Máximo 600 caracteres.")
    .optional()
    .or(z.literal("")),
});

type ConvertirFormValues = z.infer<typeof convertirSchema>;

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

  const convertirForm = useForm<ConvertirFormValues>({
    resolver: zodResolver(convertirSchema),
    mode: "onTouched",
    defaultValues: {
      fechaPrometida: calcularFechaMinimaInput(),
      anticipo: "0",
      obsPedido: "",
    },
  });

  const [medidaTarget, setMedidaTarget] = useState<CotizacionDetalleItemResponse | null>(null);
  const [lugarToma, setLugarToma] = useState("Taller");
  const [valoresMedidas, setValoresMedidas] = useState<Record<string, string>>({});
  const [medidaFieldErrors, setMedidaFieldErrors] = useState<Record<string, boolean>>({});
  const [medidaError, setMedidaError] = useState("");
  const [isSavingMedida, setIsSavingMedida] = useState(false);

  useEffect(() => {
    const cargar = async () => {
      if (!id) return;
      try {
        setIsLoading(true);
        setErrorMessage("");
        const { data } = await getCotizacionByIdService(id);
        setCotizacion(data);
        if (!data.clienteAutorizadoSinAnticipo && data.totalCotizado > 0) {
          convertirForm.setValue("anticipo", (data.totalCotizado * 0.5).toFixed(2));
        }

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

  const abrirModalMedidas = (item: CotizacionDetalleItemResponse) => {
    const existente = getUltimaMedida(item.destinatarioId, item.tipoPrendaId);
    const tipo = tiposPrenda.find((t) => t.id === item.tipoPrendaId);
    const inicial: Record<string, string> = {};
    for (const campo of tipo?.esquemaActivo?.camposRequeridos ?? []) {
      inicial[campo] = existente?.valores?.[campo] != null ? String(existente.valores[campo]) : "";
    }
    setValoresMedidas(inicial);
    setMedidaFieldErrors({});
    setMedidaError("");
    setLugarToma(existente?.lugarToma || "Taller");
    setMedidaTarget(item);
  };

  const onSaveMedidaSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!cotizacion || !medidaTarget) return;

    const tipo = tiposPrenda.find((t) => t.id === medidaTarget.tipoPrendaId);
    const campos = tipo?.esquemaActivo?.camposRequeridos ?? [];
    const numericValores: Record<string, number> = {};
    const invalids: Record<string, boolean> = {};

    for (const campo of campos) {
      const val = Number(valoresMedidas[campo]);
      if (!valoresMedidas[campo] || Number.isNaN(val) || val <= 0) {
        invalids[campo] = true;
      } else {
        numericValores[campo] = val;
      }
    }

    if (Object.keys(invalids).length > 0) {
      setMedidaFieldErrors(invalids);
      setMedidaError("Ingresa medidas válidas (mayores a 0) en todos los campos marcados.");
      return;
    }

    try {
      setIsSavingMedida(true);
      setMedidaError("");
      await registrarMedidaService(cotizacion.clienteId, medidaTarget.destinatarioId, {
        tipoPrendaId: medidaTarget.tipoPrendaId,
        valores: numericValores,
        lugarToma,
      });

      const { data: clienteActualizado } = await getClienteByIdService(cotizacion.clienteId);
      setClienteDetalle(clienteActualizado);
      setMedidaTarget(null);
    } catch (error) {
      console.error("Error guardando medidas:", error);
      setMedidaError(
        getApiErrorMessage(error, "No fue posible guardar las medidas.")
      );
    } finally {
      setIsSavingMedida(false);
    }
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
    : COTIZACION_STEPS.findIndex((s) => s.key === cotizacion.estado);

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

      {/* Línea de tiempo comercial + Resumen económico compacto */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {showTimeline && (
          <section
            aria-label="Etapa de la cotización"
            className="order-2 lg:order-1 lg:col-span-8"
          >
            <ol className="flex flex-col gap-4 md:grid md:grid-cols-4 md:gap-0">
              {COTIZACION_STEPS.map((step, index) => {
                const StepIcon = step.icon;
                const isDone = currentStepIndex > index;
                const isCurrent = currentStepIndex === index;
                const isReached = currentStepIndex >= index;
                const isFirst = index === 0;
                const isLast = index === COTIZACION_STEPS.length - 1;
                const isTopCard = index % 2 === 0;

                const statusLabel = isCurrent
                  ? "Etapa actual"
                  : isDone
                    ? "Completado"
                    : "Pendiente";

                const stepDate =
                  index === 0
                    ? new Date(cotizacion.fechaCreacion).toLocaleDateString()
                    : null;

                const metaBlock = (
                  <div
                    className={`flex flex-col justify-center px-2 ${
                      isTopCard
                        ? "md:items-center md:pt-2 md:text-center"
                        : "md:items-center md:pb-2 md:text-center"
                    }`}
                  >
                    <p
                      className={`text-xs font-medium ${
                        isCurrent
                          ? "text-[#7C5730] dark:text-[#EEBD8E]"
                          : isDone
                            ? "text-[#4B463E] dark:text-[#B4C0CE]"
                            : "text-[#4B463E]/60 dark:text-[#B4C0CE]/50"
                      }`}
                    >
                      {statusLabel}
                      {stepDate ? ` · ${stepDate}` : ""}
                    </p>
                  </div>
                );

                const cardBlock = (
                  <div
                    className={`rounded-xl border p-3.5 transition-colors ${
                      isCurrent
                        ? "border-[#B4885D] bg-white shadow-sm dark:border-[#EEBD8E]/70 dark:bg-[#111C2B]"
                        : isDone
                          ? "border-[#CDC6BA]/80 bg-white/80 dark:border-[#2B3B4E] dark:bg-[#111C2B]/70"
                          : "border-[#CDC6BA]/50 bg-[#FBF3E6]/40 opacity-75 dark:border-[#2B3B4E]/50 dark:bg-[#162436]/30"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[10px] font-semibold uppercase tracking-[0.08em] tabular-nums ${
                          isCurrent
                            ? "text-[#7C5730] dark:text-[#EEBD8E]"
                            : "text-[#4B463E]/70 dark:text-[#B4C0CE]/70"
                        }`}
                      >
                        {step.code}
                      </span>
                      {isCurrent && (
                        <span className="rounded-full bg-[#FFEEE0] px-2 py-0.5 text-[10px] font-semibold text-[#472A06] dark:bg-[#332414] dark:text-[#FFDCBD]">
                          Actual
                        </span>
                      )}
                    </div>
                    <h3
                      className={`mt-1 text-sm font-semibold ${
                        isReached
                          ? "text-[#1E1B14] dark:text-[#EDF2F7]"
                          : "text-[#4B463E]/80 dark:text-[#B4C0CE]/70"
                      }`}
                    >
                      {step.label}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#4B463E] dark:text-[#B4C0CE]">
                      {step.description}
                    </p>
                  </div>
                );

                return (
                  <li
                    key={step.key}
                    className="relative flex items-start gap-3 md:grid md:grid-rows-[1fr_auto_1fr] md:gap-0"
                  >
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className={`absolute bottom-[-16px] left-5 top-10 w-0.5 md:hidden ${
                          isDone
                            ? "bg-[#B4885D] dark:bg-[#EEBD8E]"
                            : "bg-[#CDC6BA]/70 dark:bg-[#2B3B4E]"
                        }`}
                      />
                    )}

                    <div className="hidden md:flex md:h-full md:items-end md:px-2">
                      <div className="w-full">{isTopCard ? cardBlock : metaBlock}</div>
                    </div>

                    <div className="relative z-10 flex shrink-0 items-center md:my-3 md:w-full">
                      <span
                        aria-hidden="true"
                        className={`hidden h-0.5 flex-1 md:block ${
                          isFirst
                            ? "bg-transparent"
                            : isReached
                              ? "bg-[#B4885D] dark:bg-[#EEBD8E]"
                              : "bg-[#CDC6BA]/70 dark:bg-[#2B3B4E]"
                        }`}
                      />

                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                          isCurrent
                            ? "border-[#7C5730] bg-[#7C5730] text-white shadow-sm ring-4 ring-[#B4885D]/20 dark:border-[#EEBD8E] dark:bg-[#EEBD8E] dark:text-[#142334] dark:ring-[#EEBD8E]/20"
                            : isDone
                              ? "border-[#B4885D] bg-[#FFEEE0] text-[#7C5730] dark:border-[#EEBD8E] dark:bg-[#332414] dark:text-[#EEBD8E]"
                              : "border-[#CDC6BA] bg-white text-[#4B463E]/60 dark:border-[#2B3B4E] dark:bg-[#111C2B] dark:text-[#B4C0CE]/50"
                        }`}
                      >
                        {isDone ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <StepIcon className="h-4 w-4" />
                        )}
                      </span>

                      <span
                        aria-hidden="true"
                        className={`hidden h-0.5 flex-1 md:block ${
                          isLast
                            ? "bg-transparent"
                            : isDone
                              ? "bg-[#B4885D] dark:bg-[#EEBD8E]"
                              : "bg-[#CDC6BA]/70 dark:bg-[#2B3B4E]"
                        }`}
                      />
                    </div>

                    <div className="hidden md:flex md:h-full md:items-start md:px-2">
                      <div className="w-full">{isTopCard ? metaBlock : cardBlock}</div>
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5 md:hidden">
                      {metaBlock}
                      {cardBlock}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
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

      {/* Detalle de prendas cotizadas */}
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
            const { nombre: nombrePrenda, genero: parsedGenero } = parsePrendaNombre(
              item.tipoPrendaNombre
            );
            const tipoCatalogo = tiposPrenda.find((t) => t.id === item.tipoPrendaId);
            const generoPrenda = tipoCatalogo?.genero ?? parsedGenero;
            const tieneMedida = Boolean(
              getUltimaMedida(item.destinatarioId, item.tipoPrendaId)
            );

            return (
              <Card key={item.id} className="flex flex-col overflow-hidden">
                <CardHeader className="flex flex-row items-start justify-between gap-3 pb-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#F5EDE1] dark:bg-[#162436]">
                      <GarmentIcon
                        codigoOrNombre={item.tipoPrendaNombre}
                        className="h-5 w-5 text-[#7C5730] dark:text-[#EEBD8E]"
                      />
                    </div>
                    <div className="space-y-1">
                      <CardTitle className="text-base">
                        {item.cantidad}x {nombrePrenda}
                      </CardTitle>
                      <CardDescription
                        className="inline-flex items-center gap-1.5 text-xs"
                        title={generoPrenda ? `Prenda: ${generoPrenda}` : undefined}
                      >
                        <GeneroIcon
                          genero={generoPrenda}
                          className="h-4 w-4 text-[#7C5730] dark:text-[#EEBD8E]"
                        />
                        <span>Para: {item.destinatarioNombre}</span>
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                    <Badge variant="secondary">
                      {COMPLEJIDAD_LABEL[item.complejidad] ?? item.complejidad}
                    </Badge>
                    {item.telaPorCliente && (
                      <Badge
                        variant="outline"
                        className="border-[#B4885D]/50 text-[#7C5730] dark:border-[#EEBD8E]/40 dark:text-[#EEBD8E]"
                      >
                        Tela por cliente
                      </Badge>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="flex-1 space-y-3">
                  {item.notas && (
                    <p className="rounded-lg border border-[#CDC6BA]/60 bg-[#FBF3E6]/70 px-3 py-2 text-xs text-[#4B463E] dark:border-[#2B3B4E] dark:bg-[#162436] dark:text-[#B4C0CE]">
                      <span className="font-semibold text-[#1E1B14] dark:text-[#EDF2F7]">
                        Nota:
                      </span>{" "}
                      {item.notas}
                    </p>
                  )}

                  {!cotizacion.pedidoConvertidoId && clienteDetalle && (
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span
                        className={
                          tieneMedida
                            ? "font-medium text-[#1F6E43] dark:text-[#7CE0A6]"
                            : "font-medium text-[#7C5730] dark:text-[#EEBD8E]"
                        }
                      >
                        {tieneMedida ? "Medidas listas" : "Sin medidas registradas"}
                      </span>
                      {cotizacion.estado === "Aceptada" && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => abrirModalMedidas(item)}
                          className="h-7 gap-1 px-2.5 text-xs print:hidden"
                        >
                          <Ruler className="h-3 w-3" />
                          {tieneMedida ? "Actualizar" : "Tomar medidas"}
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>

                <CardFooter className="flex flex-wrap items-center justify-between gap-2 border-t border-[#CDC6BA]/50 bg-[#FBF3E6]/50 px-6 py-3.5 pt-3.5 text-xs dark:border-[#2B3B4E]/60 dark:bg-[#162436]/40">
                  <span className="text-[#4B463E] dark:text-[#B4C0CE]">
                    Mano de obra: ${item.precioUnitarioManoObra.toFixed(2)} c/u ·{" "}
                    {item.telaPorCliente && item.cargoMaterialesCliente === 0
                      ? "Tela del cliente"
                      : `Materiales: $${item.cargoMaterialesCliente.toFixed(2)}`}
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-[11px] font-medium uppercase tracking-[0.05em] text-[#4B463E] dark:text-[#B4C0CE]">
                      Subtotal
                    </span>
                    <span className="font-['Crimson_Pro',serif] text-lg font-semibold tabular-nums text-[#7C5730] dark:text-[#EEBD8E]">
                      ${item.subtotal.toFixed(2)}
                    </span>
                  </div>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Conversión a pedido */}
      {cotizacion.estado === "Aceptada" && !cotizacion.pedidoConvertidoId && (
        <Card className="border-[#B4885D]/50 print:hidden">
          <CardHeader>
            <CardTitle className="font-['Crimson_Pro',serif] text-2xl">
              Convertir a pedido confirmado
            </CardTitle>
            <CardDescription>
              Genera el pedido con código PED-YYYY-NNNN y fija los precios y medidas actuales para iniciar confección.{" "}
              <Link
                to={`/clientes/${cotizacion.clienteId}`}
                className="font-medium text-[#7C5730] underline dark:text-[#EEBD8E]"
              >
                Revisar o tomar medidas del cliente
              </Link>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Checklist rápido de medidas por prenda */}
            <div className="space-y-2.5 rounded-xl border border-[#CDC6BA]/70 bg-[#FBF3E6]/60 p-4 dark:border-[#2B3B4E] dark:bg-[#162436]/50">
              <div className="flex items-center gap-2">
                <Ruler className="h-4 w-4 text-[#7C5730] dark:text-[#EEBD8E]" />
                <span className="text-xs font-semibold uppercase tracking-[0.06em] text-[#4B463E] dark:text-[#B4C0CE]">
                  Verificación de medidas antes de confirmar
                </span>
              </div>

              <div className="space-y-2">
                {cotizacion.detalles.map((item) => {
                  const medida = getUltimaMedida(item.destinatarioId, item.tipoPrendaId);
                  return (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-2 rounded-lg border border-[#CDC6BA]/60 bg-white px-3.5 py-2.5 dark:border-[#2B3B4E] dark:bg-[#111C2B] sm:flex-row sm:items-center"
                    >
                      <div className="flex items-center gap-2.5">
                        {medida ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1F6E43] dark:text-[#7CE0A6]" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 shrink-0 text-[#B4885D] dark:text-[#EEBD8E]" />
                        )}
                        <div className="text-sm">
                          <span className="font-medium text-[#1E1B14] dark:text-[#EDF2F7]">
                            {item.tipoPrendaNombre} · {item.destinatarioNombre}
                          </span>
                          <p className="text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                            {medida
                              ? `Medidas listas (${new Date(medida.fechaToma).toLocaleDateString()})`
                              : "Faltan medidas registradas"}
                          </p>
                        </div>
                      </div>

                      <Button
                        type="button"
                        size="sm"
                        variant={medida ? "outline" : "default"}
                        onClick={() => abrirModalMedidas(item)}
                      >
                        <Ruler className="h-3.5 w-3.5" />
                        {medida ? "Actualizar" : "Tomar medidas ahora"}
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>

            <Form {...convertirForm}>
              <form
                onSubmit={convertirForm.handleSubmit(onConvertirSubmit)}
                noValidate
                className="grid gap-4 sm:grid-cols-3"
              >
                <FormField
                  control={convertirForm.control}
                  name="fechaPrometida"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Fecha prometida (mín. 3 días hábiles)</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="date"
                          min={calcularFechaMinimaInput()}
                          className="h-11 rounded-[10px]"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={convertirForm.control}
                  name="anticipo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Anticipo acordado ($)</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="number"
                          step="0.01"
                          min="0"
                          className="h-11 rounded-[10px]"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={convertirForm.control}
                  name="obsPedido"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Observaciones del pedido</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="Opcional"
                          className="h-11 rounded-[10px]"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end sm:col-span-3">
                  <Button
                    type="submit"
                    className="h-11 px-6"
                  disabled={
                    isUpdating ||
                    cotizacion.detalles.some(
                      (item) => !getUltimaMedida(item.destinatarioId, item.tipoPrendaId)
                    )
                  }
                >
                  {isUpdating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Confirmando pedido...
                    </>
                  ) : (
                    <>
                      <ArrowRightCircle className="h-4 w-4" />
                    Confirmar y crear pedido
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
        </Card>
      )}

      {/* Modal rápido de toma de medidas sin salir de la cotización */}
      <Dialog open={Boolean(medidaTarget)} onOpenChange={(open) => !open && setMedidaTarget(null)}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>
              Tomar medidas · {medidaTarget?.tipoPrendaNombre}
            </DialogTitle>
            <DialogDescription>
              Destinatario: {medidaTarget?.destinatarioNombre} (valores en centímetros).
            </DialogDescription>
          </DialogHeader>

          {medidaError && (
            <p className="rounded-lg border border-[#BA1A1A]/40 bg-[#FFDAD6] px-3 py-2 text-xs font-medium text-[#410002] dark:border-[#FFB4AB]/40 dark:bg-[#93000A]/50 dark:text-[#FFDAD6]">
              {medidaError}
            </p>
          )}

          <form onSubmit={onSaveMedidaSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Lugar de toma</Label>
              <Select value={lugarToma} onValueChange={setLugarToma}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Taller">Taller</SelectItem>
                  <SelectItem value="Domicilio">Domicilio</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {(
                tiposPrenda.find((t) => t.id === medidaTarget?.tipoPrendaId)?.esquemaActivo
                  ?.camposRequeridos ?? []
              ).map((campo) => (
                <div key={campo} className="space-y-1">
                  <Label htmlFor={`modal-medida-${campo}`} className="capitalize">
                    {campo.replace(/_/g, " ")} (cm)
                  </Label>
                  <Input
                    id={`modal-medida-${campo}`}
                    type="number"
                    step="0.1"
                    min="0.1"
                    aria-invalid={Boolean(medidaFieldErrors[campo])}
                    value={valoresMedidas[campo] ?? ""}
                    onChange={(e) => {
                      setMedidaFieldErrors((prev) => ({ ...prev, [campo]: false }));
                      setValoresMedidas((prev) => ({
                        ...prev,
                        [campo]: e.target.value,
                      }));
                    }}
                    className="h-10 rounded-[10px]"
                  />
                  {medidaFieldErrors[campo] && (
                    <p className="text-xs font-medium text-[#BA1A1A] dark:text-[#FFB4AB]">
                      Debe ser mayor a 0.
                    </p>
                  )}
                </div>
              ))}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setMedidaTarget(null)}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isSavingMedida}>
                {isSavingMedida ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  "Guardar medidas"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={showRechazarDialog} onOpenChange={setShowRechazarDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FFDAD6] text-[#BA1A1A] dark:bg-[#93000A]/60 dark:text-[#FFB4AB]">
                <XCircle className="h-4 w-4" />
              </div>
              <div>
                <DialogTitle>Rechazar cotización</DialogTitle>
                <DialogDescription>
                  {cotizacion.correlativo} · {cotizacion.clienteNombre}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <p className="text-sm leading-relaxed text-[#4B463E] dark:text-[#B4C0CE]">
            ¿Confirmas que deseas marcar esta cotización como rechazada? No podrá
            convertirse en pedido después.
          </p>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isUpdating}
              onClick={() => setShowRechazarDialog(false)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isUpdating}
              onClick={async () => {
                await cambiarEstado("Rechazada");
                setShowRechazarDialog(false);
              }}
            >
              {isUpdating && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
              Rechazar cotización
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CotizacionDetallePage;
