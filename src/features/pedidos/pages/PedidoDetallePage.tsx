import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useParams } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowLeft,
  Calendar,
  Check,
  ClipboardCheck,
  Loader2,
  MessageSquareText,
  PackageCheck,
  Plus,
  Printer,
  Ruler,
  Scissors,
  Truck,
} from "lucide-react";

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
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { getApiErrorMessage } from "@/utils/apiError";
import { formatMedidaLabel, parsePrendaNombre } from "@/lib/utils";
import {
  agregarObservacionPedidoService,
  getPedidoByIdService,
} from "../services/pedidos.services";
import { EstadoPedido, PedidoDetalleResponse } from "../types/pedidos.interface";

const COMPLEJIDAD_LABEL: Record<string, string> = {
  Basica: "Básica",
  Media: "Media",
  Alta: "Alta",
};

const PEDIDO_STEPS: Array<{
  key: EstadoPedido;
  code: string;
  label: string;
  description: string;
  icon: typeof ClipboardCheck;
}> = [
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
    const abs = Math.abs(diffDays);
    return {
      label: `Atrasado ${abs} ${abs === 1 ? "día" : "días"}`,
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

const observacionSchema = z.object({
  contenido: z
    .string()
    .trim()
    .min(1, "Escribe una observación antes de guardar.")
    .max(600, "La observación no puede superar 600 caracteres."),
});

type ObservacionFormValues = z.infer<typeof observacionSchema>;

const PedidoDetallePage = () => {
  const { id } = useParams<{ id: string }>();
  const [pedido, setPedido] = useState<PedidoDetalleResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [showObsDialog, setShowObsDialog] = useState(false);
  const [isAddingNota, setIsAddingNota] = useState(false);
  const [isSavingNota, setIsSavingNota] = useState(false);

  const notaForm = useForm<ObservacionFormValues>({
    resolver: zodResolver(observacionSchema),
    mode: "onTouched",
    defaultValues: { contenido: "" },
  });
  const contenidoNota = notaForm.watch("contenido") ?? "";

  useEffect(() => {
    const cargar = async () => {
      if (!id) return;
      try {
        setIsLoading(true);
        setErrorMessage("");
        const { data } = await getPedidoByIdService(id);
        setPedido(data);
      } catch (error) {
        console.error("Error cargando pedido:", error);
        setErrorMessage("No fue posible cargar el detalle del pedido.");
      } finally {
        setIsLoading(false);
      }
    };
    void cargar();
  }, [id]);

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

  const saldoPendiente = Math.max(0, pedido.totalAcordado - pedido.anticipoAcordado);
  const porcentajeAnticipo =
    pedido.totalAcordado > 0
      ? Math.min(100, Math.round((pedido.anticipoAcordado / pedido.totalAcordado) * 100))
      : 0;
  const currentStepIndex = PEDIDO_STEPS.findIndex((s) => s.key === pedido.estado);
  const urgencia = getEntregaUrgencia(pedido.fechaPrometida, pedido.estado);
  const notasSeguimiento = pedido.notasSeguimiento ?? [];
  const totalNotas = (pedido.observaciones ? 1 : 0) + notasSeguimiento.length;

  const handleAgregarNota = async (values: ObservacionFormValues) => {
    if (!pedido) return;
    try {
      setIsSavingNota(true);
      const { data } = await agregarObservacionPedidoService(pedido.id, {
        contenido: values.contenido.trim(),
      });
      setPedido((prev) =>
        prev
          ? {
              ...prev,
              notasSeguimiento: [data, ...(prev.notasSeguimiento ?? [])],
            }
          : prev
      );
      notaForm.reset({ contenido: "" });
      setIsAddingNota(false);
    } catch (error) {
      console.error("Error agregando observación:", error);
      notaForm.setError("contenido", {
        message: getApiErrorMessage(
          error,
          "No fue posible guardar la observación."
        ),
      });
    } finally {
      setIsSavingNota(false);
    }
  };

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
            <Link
              to={`/clientes/${pedido.clienteId}`}
              className="hover:underline"
            >
              {pedido.clienteNombre}
            </Link>
          </h1>
          <p className="mt-1 inline-flex flex-wrap items-center gap-2 text-xs text-[#4B463E] dark:text-[#B4C0CE]">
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
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              notaForm.clearErrors();
              setIsAddingNota(totalNotas === 0);
              setShowObsDialog(true);
            }}
            className="h-10 shrink-0 gap-2 border-[#B4885D]/50 text-[#7C5730] hover:bg-[#FFEEE0] dark:border-[#EEBD8E]/40 dark:text-[#EEBD8E] dark:hover:bg-[#332414]"
          >
            <MessageSquareText className="h-4 w-4" />
            {totalNotas > 0
              ? `Observaciones (${totalNotas})`
              : "Agregar observación"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => window.print()}
            className="h-10 shrink-0 gap-2"
          >
            <Printer className="h-4 w-4" />
            Imprimir ficha
          </Button>
        </div>
      </section>

      {/* Resumen económico (primero en móvil, a la derecha de la línea de tiempo en desktop) */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {pedido.estado !== "Cancelado" && (
          <section
            aria-label="Etapa del pedido"
            className="order-2 lg:order-1 lg:col-span-8"
          >
            <ol className="flex flex-col gap-4 md:grid md:grid-cols-4 md:gap-0">
              {PEDIDO_STEPS.map((step, index) => {
                const StepIcon = step.icon;
                const isDone = currentStepIndex > index;
                const isCurrent = currentStepIndex === index;
                const isReached = currentStepIndex >= index;
                const isFirst = index === 0;
                const isLast = index === PEDIDO_STEPS.length - 1;
                const isTopCard = index % 2 === 0;

                const statusLabel = isCurrent
                  ? "Etapa actual"
                  : isDone
                    ? "Completado"
                    : "Pendiente";

                const stepDate =
                  index === 0
                    ? new Date(pedido.fechaCreacion).toLocaleDateString()
                    : index === PEDIDO_STEPS.length - 1
                      ? new Date(pedido.fechaPrometida).toLocaleDateString()
                      : null;

                const metaBlock = (
                  <div
                    className={`flex flex-col justify-center px-2 ${isTopCard ? "md:items-center md:text-center md:pt-2" : "md:items-center md:text-center md:pb-2"
                      }`}
                  >
                    <span
                      className={`text-xs font-semibold ${isCurrent
                        ? "text-[#7C5730] dark:text-[#EEBD8E]"
                        : isDone
                          ? "text-[#1F6E43] dark:text-[#7CE0A6]"
                          : "text-[#4B463E] dark:text-[#B4C0CE]"
                        }`}
                    >
                      {statusLabel}
                    </span>
                    {stepDate && (
                      <span className="text-[11px] tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
                        {stepDate}
                      </span>
                    )}
                  </div>
                );

                const cardBlock = (
                  <Card
                    className={`transition-all ${isCurrent
                      ? "border-[#B4885D] bg-white shadow-[0_12px_28px_-14px_rgba(124,87,48,0.28)] dark:border-[#EEBD8E]/70 dark:bg-[#111C2B]"
                      : isDone
                        ? "border-[#CDC6BA]/80 bg-white shadow-sm dark:border-[#2B3B4E] dark:bg-[#111C2B]"
                        : "border-[#CDC6BA]/50 bg-white/65 opacity-75 dark:border-[#2B3B4E]/50 dark:bg-[#111C2B]/60"
                      }`}
                  >
                    <CardContent className="space-y-2 p-4">
                      <div className="flex items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F5EDE1] text-[11px] font-semibold tabular-nums text-[#142334] dark:bg-[#162436] dark:text-[#D4E4FB]"
                        >
                          {step.code}
                        </span>
                        <p className="truncate text-sm font-semibold text-[#1E1B14] dark:text-[#EDF2F7]">
                          {step.label}
                        </p>
                      </div>
                      <p className="text-xs leading-relaxed text-[#4B463E] dark:text-[#B4C0CE]">
                        {step.description}
                      </p>
                    </CardContent>
                  </Card>
                );

                return (
                  <li
                    key={step.key}
                    className="relative flex items-start gap-3 md:grid md:grid-rows-[1fr_auto_1fr] md:items-center md:gap-3"
                  >
                    {/* Conector vertical móvil */}
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className={`absolute left-[18px] top-10 bottom-[-1rem] w-0.5 md:hidden ${isDone
                          ? "bg-[#B4885D] dark:bg-[#EEBD8E]"
                          : "bg-[#CDC6BA]/70 dark:bg-[#2B3B4E]"
                          }`}
                      />
                    )}

                    {/* Fila superior (desktop: tarjeta en pares, meta en impares) */}
                    <div className="hidden md:flex md:h-full md:items-end md:px-2">
                      <div className="w-full">{isTopCard ? cardBlock : metaBlock}</div>
                    </div>

                    {/* Marcador central + conectores horizontales */}
                    <div className="relative z-10 flex shrink-0 items-center md:w-full">
                      <span
                        aria-hidden="true"
                        className={`hidden h-0.5 flex-1 md:block ${isFirst
                          ? "bg-transparent"
                          : isReached
                            ? "bg-[#B4885D] dark:bg-[#EEBD8E]"
                            : "bg-[#CDC6BA]/70 dark:bg-[#2B3B4E]"
                          }`}
                      />

                      <span
                        aria-hidden="true"
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${isCurrent
                          ? "border-[#142334] bg-[#142334] text-white ring-4 ring-[#FFEEE0] dark:border-[#EEBD8E] dark:bg-[#264363] dark:ring-[#332414]"
                          : isDone
                            ? "border-[#1F6E43] bg-[#1F6E43] text-white dark:border-[#3DA86E] dark:bg-[#1F6E43]"
                            : "border-[#CDC6BA] bg-white text-[#4B463E] dark:border-[#2B3B4E] dark:bg-[#111C2B] dark:text-[#B4C0CE]"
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
                        className={`hidden h-0.5 flex-1 md:block ${isLast
                          ? "bg-transparent"
                          : isDone
                            ? "bg-[#B4885D] dark:bg-[#EEBD8E]"
                            : "bg-[#CDC6BA]/70 dark:bg-[#2B3B4E]"
                          }`}
                      />
                    </div>

                    {/* Fila inferior (desktop: meta en pares, tarjeta en impares) */}
                    <div className="hidden md:flex md:h-full md:items-start md:px-2">
                      <div className="w-full">{isTopCard ? metaBlock : cardBlock}</div>
                    </div>

                    {/* Contenido móvil */}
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
          className={`order-1 lg:order-2 ${pedido.estado !== "Cancelado" ? "lg:col-span-4" : "lg:col-span-5"
            }`}
        >
          <CardHeader className="pb-3">
            <CardDescription className="text-xs font-semibold uppercase tracking-[0.06em] text-[#7C5730] dark:text-[#EEBD8E]">
              Resumen de pago
            </CardDescription>
            <CardTitle className="font-['Crimson_Pro',serif] text-3xl font-semibold tabular-nums text-[#1E1B14] dark:text-[#EDF2F7]">
              ${pedido.totalAcordado.toFixed(2)}
            </CardTitle>
            <CardDescription>Total acordado</CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="space-y-2 pt-3 dark:border-[#2B3B4E]/50 print:hidden">
              <div className="flex items-center justify-between text-xs font-medium text-[#4B463E] dark:text-[#B4C0CE]">
                <span>Progreso de pago</span>
                <span className="font-semibold tabular-nums text-[#1E1B14] dark:text-[#EDF2F7]">
                  {porcentajeAnticipo}%
                </span>
              </div>
              <Progress value={porcentajeAnticipo} />
            </div>

            <dl className="divide-y divide-[#CDC6BA]/50 border-t border-[#CDC6BA]/50 text-sm dark:divide-[#2B3B4E]/50 dark:border-[#2B3B4E]/50">
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-[#4B463E] dark:text-[#B4C0CE]">
                  Anticipo recibido
                </dt>
                <dd className="font-semibold tabular-nums text-[#1E1B14] dark:text-[#EDF2F7]">
                  ${pedido.anticipoAcordado.toFixed(2)}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-[#4B463E] dark:text-[#B4C0CE]">
                  Pendiente por pagar
                </dt>
                <dd className="font-semibold tabular-nums text-[#7C5730] dark:text-[#EEBD8E]">
                  ${saldoPendiente.toFixed(2)}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>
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
          {pedido.prendas.map((prenda, idx) => {
            const { nombre: nombrePrenda, genero: generoPrenda } = parsePrendaNombre(
              prenda.nombreTipoPrendaSnapshot
            );
            return (
              <Card key={prenda.id} className="flex flex-col overflow-hidden">
                <CardHeader className="flex flex-row items-start justify-between gap-3 pb-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#F5EDE1] dark:bg-[#162436]">
                      <GarmentIcon
                        codigoOrNombre={prenda.nombreTipoPrendaSnapshot}
                        className="h-5 w-5 text-[#7C5730] dark:text-[#EEBD8E]"
                      />
                    </div>
                    <div className="space-y-1">
                      <CardTitle className="text-base">
                        #{idx + 1} · {nombrePrenda}
                      </CardTitle>
                      <CardDescription
                        className="inline-flex items-center gap-1.5 text-xs"
                        title={generoPrenda ? `Prenda: ${generoPrenda}` : undefined}
                      >
                        <GeneroIcon
                          genero={generoPrenda}
                          className="h-4 w-4 text-[#7C5730] dark:text-[#EEBD8E]"
                        />
                        <span>Para: {prenda.nombreDestinatarioSnapshot}</span>
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                    <Badge variant="outline">{prenda.estado}</Badge>
                    <Badge variant="secondary">
                      {COMPLEJIDAD_LABEL[prenda.complejidad] ?? prenda.complejidad}
                    </Badge>
                    {prenda.telaPorCliente && (
                      <Badge
                        variant="outline"
                        className="border-[#B4885D]/50 text-[#7C5730] dark:border-[#EEBD8E]/40 dark:text-[#EEBD8E]"
                      >
                        Tela por cliente
                      </Badge>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="flex-1 space-y-4">
                  {prenda.notas && (
                    <p className="rounded-lg border border-[#CDC6BA]/60 bg-[#FBF3E6]/70 px-3 py-2 text-xs text-[#4B463E] dark:border-[#2B3B4E] dark:bg-[#162436] dark:text-[#B4C0CE]">
                      <span className="font-semibold text-[#1E1B14] dark:text-[#EDF2F7]">
                        Nota de confección:
                      </span>{" "}
                      {prenda.notas}
                    </p>
                  )}

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.06em] text-[#4B463E] dark:text-[#B4C0CE]">
                        <Ruler className="h-3.5 w-3.5" />
                        Medidas de confección (cm)
                      </p>
                      <span className="text-[11px] text-[#4B463E]/80 dark:text-[#B4C0CE]/80">
                        Registradas al confirmar
                      </span>
                    </div>

                    {prenda.medidasSnapshot ? (
                      <div className="rounded-xl border border-[#CDC6BA]/60 bg-[#FBF3E6]/45 px-3.5 py-1 dark:border-[#2B3B4E] dark:bg-[#162436]/50">
                        <dl className="grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
                          {Object.entries(prenda.medidasSnapshot).map(([k, v]) => (
                            <div
                              key={k}
                              className="flex items-center justify-between border-b border-dashed border-[#CDC6BA]/55 py-2 text-xs last:border-b-0 dark:border-[#2B3B4E]/60"
                            >
                              <dt className="truncate text-[#4B463E] dark:text-[#B4C0CE]">
                                {formatMedidaLabel(k)}
                              </dt>
                              <dd className="ml-2 shrink-0 font-semibold tabular-nums text-[#1E1B14] dark:text-[#EDF2F7]">
                                {String(v)} cm
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    ) : (
                      <p className="rounded-xl border border-dashed border-[#CDC6BA]/70 px-3.5 py-3 text-xs text-[#4B463E] dark:border-[#2B3B4E] dark:text-[#B4C0CE]">
                        Sin medidas registradas al confirmar el pedido.
                      </p>
                    )}
                  </div>
                </CardContent>

                <CardFooter className="flex flex-wrap items-center justify-between gap-2 border-t border-[#CDC6BA]/50 bg-[#FBF3E6]/50 px-6 py-3.5 pt-3.5 text-xs dark:border-[#2B3B4E]/60 dark:bg-[#162436]/40">
                  <span className="text-[#4B463E] dark:text-[#B4C0CE]">
                    Mano de obra: ${prenda.precioManoObraAcordado.toFixed(2)} ·{" "}
                    {prenda.telaPorCliente && prenda.cargoMaterialesAcordado === 0
                      ? "Tela del cliente"
                      : `Materiales: $${prenda.cargoMaterialesAcordado.toFixed(2)}`}
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-[11px] font-medium uppercase tracking-[0.05em] text-[#4B463E] dark:text-[#B4C0CE]">
                      Total prenda
                    </span>
                    <span className="font-['Crimson_Pro',serif] text-lg font-semibold tabular-nums text-[#7C5730] dark:text-[#EEBD8E]">
                      ${prenda.precioTotalAcordado.toFixed(2)}
                    </span>
                  </div>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </section>

      <Dialog
        open={showObsDialog}
        onOpenChange={(open) => {
          setShowObsDialog(open);
          if (!open) {
            setIsAddingNota(false);
            notaForm.clearErrors();
          }
        }}
      >
        <DialogContent className="flex max-h-[75vh] max-w-lg flex-col overflow-hidden">
          <DialogHeader className="shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FFEEE0] text-[#7C5730] dark:bg-[#332414] dark:text-[#EEBD8E]">
                <MessageSquareText className="h-4 w-4" />
              </div>
              <div>
                <DialogTitle>Bitácora de observaciones</DialogTitle>
                <DialogDescription>
                  {pedido.correlativo} · {pedido.clienteNombre}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div
            className={`grid shrink-0 transition-[grid-template-rows,opacity,transform] duration-300 ease-out ${
              isAddingNota
                ? "grid-rows-[1fr] translate-y-0 opacity-100"
                : "pointer-events-none grid-rows-[0fr] -translate-y-2 opacity-0"
            }`}
            aria-hidden={!isAddingNota}
          >
            <div className="overflow-hidden">
              <Form {...notaForm}>
                <form
                  onSubmit={notaForm.handleSubmit(handleAgregarNota)}
                  noValidate
                  className="space-y-3 pt-0.5"
                >
                  <FormField
                    control={notaForm.control}
                    name="contenido"
                    render={({ field }) => (
                      <FormItem className="space-y-1">
                        <FormLabel className="block text-xs font-medium uppercase tracking-[0.06em] text-[#4B463E] dark:text-[#B4C0CE]">
                          Nueva nota de taller
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            rows={3}
                            maxLength={600}
                            placeholder="Ej. En primera prueba se ajustó 1 cm en cintura..."
                            className="h-20 resize-none rounded-xl"
                          />
                        </FormControl>
                        <div className="flex items-center justify-between gap-2">
                          <FormMessage />
                          <span className="ml-auto text-[11px] tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
                            {contenidoNota.length}/600
                          </span>
                        </div>
                      </FormItem>
                    )}
                  />
                  <div className="flex items-center justify-end gap-2">
                    {totalNotas > 0 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setIsAddingNota(false);
                          notaForm.clearErrors();
                        }}
                      >
                        Cancelar
                      </Button>
                    )}
                    <Button type="submit" size="sm" disabled={isSavingNota}>
                      {isSavingNota && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
                      Guardar nota
                    </Button>
                  </div>
                </form>
              </Form>
            </div>
          </div>

          <div
            className={`grid min-h-0 transition-[grid-template-rows,opacity,transform] duration-300 ease-out ${
              !isAddingNota
                ? "flex-1 grid-rows-[1fr] translate-y-0 opacity-100"
                : "pointer-events-none grid-rows-[0fr] translate-y-3 opacity-0"
            }`}
            aria-hidden={isAddingNota}
          >
            <div className="flex min-h-0 flex-col gap-3 overflow-hidden">
              <div className="flex shrink-0 items-center justify-between">
                <span className="text-xs font-medium text-[#4B463E] dark:text-[#B4C0CE]">
                  {totalNotas === 1
                    ? "1 observación registrada"
                    : `${totalNotas} observaciones registradas`}
                </span>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    notaForm.clearErrors();
                    setIsAddingNota(true);
                  }}
                >
                  <Plus className="mr-1.5 h-3.5 w-3.5" />
                  Nueva nota
                </Button>
              </div>

              <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto pr-1">
                {notasSeguimiento.map((nota) => (
                  <div
                    key={nota.id}
                    className="space-y-1.5 rounded-xl border border-[#CDC6BA]/60 border-l-4 border-l-[#B4885D] bg-[#FBF3E6]/60 p-3 dark:border-[#2B3B4E] dark:border-l-[#EEBD8E] dark:bg-[#162436]"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#4B463E] dark:text-[#B4C0CE]">
                      <span className="font-semibold text-[#7C5730] dark:text-[#EEBD8E]">
                        {nota.autorNombre || "Taller"}
                      </span>
                      <span className="tabular-nums">
                        {new Date(nota.fechaCreacion).toLocaleString()}
                      </span>
                    </div>
                    <p className="whitespace-pre-line text-sm leading-relaxed text-[#1E1B14] dark:text-[#EDF2F7]">
                      {nota.contenido}
                    </p>
                  </div>
                ))}

                {pedido.observaciones && (
                  <div className="space-y-1.5 rounded-xl border border-[#CDC6BA]/60 border-l-4 border-l-[#7C5730]/60 bg-[#F5EDE1]/60 p-3 dark:border-[#2B3B4E] dark:border-l-[#EEBD8E]/60 dark:bg-[#162436]/60">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7C5730] dark:text-[#EEBD8E]">
                      Observación inicial al confirmar
                    </span>
                    <p className="whitespace-pre-line text-sm leading-relaxed text-[#1E1B14] dark:text-[#EDF2F7]">
                      {pedido.observaciones}
                    </p>
                  </div>
                )}

                {!pedido.observaciones && notasSeguimiento.length === 0 && (
                  <p className="rounded-xl border border-dashed border-[#CDC6BA]/70 px-3.5 py-4 text-center text-xs text-[#4B463E] dark:border-[#2B3B4E] dark:text-[#B4C0CE]">
                    Aún no hay observaciones registradas para este pedido.
                  </p>
                )}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PedidoDetallePage;
