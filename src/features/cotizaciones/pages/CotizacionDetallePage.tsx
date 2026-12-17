import { FormEvent, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRightCircle,
  CheckCircle2,
  Loader2,
  Ruler,
  Send,
  XCircle,
} from "lucide-react";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import {
  getClienteByIdService,
  registrarMedidaService,
} from "@/features/clientes/services/clientes.services";
import { ClienteDetalle } from "@/features/clientes/types/clientes.interface";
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

  return (
    <div className="flex flex-col gap-6">
      <div>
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
            <Badge variant="outline">{cotizacion.estado}</Badge>
          </div>
          <h1 className="font-['Crimson_Pro',serif] text-3xl font-semibold text-[#254D70] dark:text-[#EDF2F7]">
            {cotizacion.clienteNombre}
          </h1>
          <p className="text-xs text-[#4B463E] dark:text-[#B4C0CE]">
            Margen sobre materiales: {cotizacion.margenMaterialesPorcentaje}% ·{" "}
            {cotizacion.clienteAutorizadoSinAnticipo
              ? "Autorizado sin anticipo"
              : "Requiere anticipo"}
          </p>
        </div>

        {!cotizacion.pedidoConvertidoId && (
          <div className="flex flex-wrap gap-2">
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
                  onClick={() => void cambiarEstado("Rechazada")}
                >
                  <XCircle className="h-4 w-4" />
                  Rechazar
                </Button>
              </>
            )}
          </div>
        )}
      </section>

      <ErrorBanner message={errorMessage} onDismiss={() => setErrorMessage("")} />

      {cotizacion.pedidoConvertidoId && (
        <div className="flex items-center justify-between rounded-2xl border border-[#1F6E43]/40 bg-[#1F6E43]/10 p-4 dark:bg-[#1F6E43]/20">
          <span className="text-sm font-medium text-[#1F6E43] dark:text-[#7CE0A6]">
            Esta cotización ya fue convertida en un pedido confirmado.
          </span>
          <Button asChild size="sm">
            <Link to={`/pedidos/${cotizacion.pedidoConvertidoId}`}>Ver pedido</Link>
          </Button>
        </div>
      )}

      {/* Resumen económico */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Mano de obra</CardDescription>
            <CardTitle className="font-['Crimson_Pro',serif] text-2xl tabular-nums">
              ${cotizacion.totalManoObra.toFixed(2)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Materiales al cliente</CardDescription>
            <CardTitle className="font-['Crimson_Pro',serif] text-2xl tabular-nums">
              ${cotizacion.totalMaterialesCliente.toFixed(2)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total cotizado</CardDescription>
            <CardTitle className="font-['Crimson_Pro',serif] text-2xl tabular-nums text-[#7C5730] dark:text-[#EEBD8E]">
              ${cotizacion.totalCotizado.toFixed(2)}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Detalle de prendas */}
      <Card>
        <CardHeader>
          <CardTitle className="font-['Crimson_Pro',serif] text-xl">
            Prendas cotizadas
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {cotizacion.detalles.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-2 rounded-xl border border-[#CDC6BA]/60 bg-[#FBF3E6]/60 p-4 dark:border-[#2B3B4E] dark:bg-[#162436]/60 sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-semibold text-[#1E1B14] dark:text-[#EDF2F7]">
                  {item.cantidad}x {item.tipoPrendaNombre} · {item.destinatarioNombre}
                </p>
                <p className="text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                  Complejidad: {item.complejidad} · Mano de obra: $
                  {item.precioUnitarioManoObra.toFixed(2)} c/u · Materiales: $
                  {item.cargoMaterialesCliente.toFixed(2)}
                  {item.telaPorCliente ? " · Tela por cliente" : ""}
                </p>
              </div>
              <span className="rounded-full bg-[#FFEEE0] px-3 py-1 text-sm font-semibold tabular-nums text-[#472A06] dark:bg-[#332414] dark:text-[#FFDCBD]">
                ${item.subtotal.toFixed(2)}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Conversión a pedido */}
      {cotizacion.estado === "Aceptada" && !cotizacion.pedidoConvertidoId && (
        <Card className="border-[#B4885D]/50">
          <CardHeader>
            <CardTitle className="font-['Crimson_Pro',serif] text-2xl">
              Convertir a pedido confirmado
            </CardTitle>
            <CardDescription>
              Genera el correlativo PED-YYYY-NNNN y guarda la instantánea histórica de precios y medidas.{" "}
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
    </div>
  );
};

export default CotizacionDetallePage;
