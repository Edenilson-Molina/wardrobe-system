import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  Ban,
  CheckCircle2,
  CreditCard,
  Loader2,
  Plus,
  Receipt,
  X,
} from "lucide-react";

import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { PERMISSIONS } from "@/constants/permissions";
import { useSessionStore } from "@/store/session.store";
import { getApiErrorMessage } from "@/utils/apiError";
import { anularPagoSchema, registrarPagoSchema } from "../schemas/fase4.schema";
import {
  anularPagoService,
  listPagosPedidoService,
  registrarPagoPedidoService,
} from "../services/pedidos.services";
import {
  MetodoPago,
  PagoResponse,
  ResumenPagosPedidoResponse,
  TipoPago,
} from "../types/pedidos.interface";

interface PagosPedidoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pedidoId: string;
  correlativo: string;
  clienteNombre: string;
  onUpdated: () => Promise<void> | void;
}

const TIPO_LABELS: Record<TipoPago, string> = {
  Anticipo: "Anticipo",
  Abono: "Abono",
  Liquidacion: "Liquidación",
};

const METODO_LABELS: Record<MetodoPago, string> = {
  Efectivo: "Efectivo",
  Transferencia: "Transferencia",
  Tarjeta: "Tarjeta",
  Otro: "Otro",
};

export function PagosPedidoDialog({
  open,
  onOpenChange,
  pedidoId,
  correlativo,
  clienteNombre,
  onUpdated,
}: PagosPedidoDialogProps) {
  const canAnular = useSessionStore((state) =>
    state.hasPermission(PERMISSIONS.PAGOS_ANULAR)
  );

  const [resumen, setResumen] = useState<ResumenPagosPedidoResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [monto, setMonto] = useState("");
  const [tipo, setTipo] = useState<TipoPago>("Anticipo");
  const [metodo, setMetodo] = useState<MetodoPago>("Efectivo");
  const [referencia, setReferencia] = useState("");
  const [observaciones, setObservaciones] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  const [anulandoPagoId, setAnulandoPagoId] = useState<string | null>(null);
  const [motivoAnulacion, setMotivoAnulacion] = useState("");
  const [motivoError, setMotivoError] = useState("");
  const [isAnulando, setIsAnulando] = useState(false);

  const cargarPagos = useCallback(async () => {
    try {
      setIsLoading(true);
      setErrorMsg("");
      const { data } = await listPagosPedidoService(pedidoId);
      setResumen(data);
      if (data.totalPagado > 0 && data.saldoPendiente > 0) {
        setTipo("Abono");
      } else {
        setTipo("Anticipo");
      }
    } catch (error) {
      setErrorMsg(
        getApiErrorMessage(error, "No fue posible cargar el historial de pagos.")
      );
    } finally {
      setIsLoading(false);
    }
  }, [pedidoId]);

  useEffect(() => {
    if (open) {
      setShowForm(false);
      setAnulandoPagoId(null);
      setMotivoAnulacion("");
      setMotivoError("");
      setFieldErrors({});
      void cargarPagos();
    }
  }, [open, cargarPagos]);

  const abrirFormulario = () => {
    setErrorMsg("");
    setFieldErrors({});
    setReferencia("");
    setObservaciones("");
    if (resumen && resumen.saldoPendiente > 0) {
      const sugerido =
        resumen.totalPagado === 0 && resumen.anticipoAcordado > 0
          ? Math.min(resumen.anticipoAcordado, resumen.saldoPendiente)
          : resumen.saldoPendiente;
      setMonto(sugerido.toFixed(2));
    } else {
      setMonto("");
    }
    setShowForm(true);
  };

  const onRegistrarSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setFieldErrors({});

    const parsed = registrarPagoSchema.safeParse({
      monto: Number(monto),
      tipo,
      metodo,
      referencia: referencia.trim() || undefined,
      observaciones: observaciones.trim() || undefined,
    });

    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "general");
        if (!next[key]) next[key] = issue.message;
      }
      setFieldErrors(next);
      return;
    }

    try {
      setIsSaving(true);
      await registrarPagoPedidoService(pedidoId, {
        monto: parsed.data.monto,
        tipo: parsed.data.tipo,
        metodo: parsed.data.metodo,
        referencia: parsed.data.referencia ?? null,
        observaciones: parsed.data.observaciones ?? null,
      });
      setShowForm(false);
      await cargarPagos();
      await onUpdated();
    } catch (error) {
      setErrorMsg(
        getApiErrorMessage(error, "No fue posible registrar el pago.")
      );
    } finally {
      setIsSaving(false);
    }
  };

  const onConfirmarAnulacion = async (pago: PagoResponse) => {
    setErrorMsg("");
    setMotivoError("");

    const parsed = anularPagoSchema.safeParse({ motivo: motivoAnulacion });
    if (!parsed.success) {
      setMotivoError(
        parsed.error.issues[0]?.message ?? "Indica el motivo de la anulación."
      );
      return;
    }

    try {
      setIsAnulando(true);
      await anularPagoService(pago.id, { motivo: parsed.data.motivo });
      setAnulandoPagoId(null);
      setMotivoAnulacion("");
      await cargarPagos();
      await onUpdated();
    } catch (error) {
      setErrorMsg(getApiErrorMessage(error, "No fue posible anular el pago."));
    } finally {
      setIsAnulando(false);
    }
  };

  const pagos = resumen?.pagos ?? [];
  const saldoPendiente = resumen?.saldoPendiente ?? 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[88vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
        <DialogHeader className="shrink-0 px-6 pt-6 pb-3">
          <DialogTitle className="flex items-center gap-2 font-['Crimson_Pro',serif] text-2xl">
            <CreditCard className="h-5 w-5 text-[#7C5730] dark:text-[#EEBD8E]" />
            Pagos y saldo
          </DialogTitle>
          <DialogDescription>
            {correlativo} · {clienteNombre}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 space-y-4 overflow-y-auto px-6 pt-1 pb-6">
        {errorMsg && <ErrorBanner message={errorMsg} />}

        {isLoading && !resumen ? (
          <div className="flex items-center justify-center gap-2 py-8 text-sm text-[#4B463E] dark:text-[#B4C0CE]">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Cargando pagos...</span>
          </div>
        ) : (
          <div className="animate-atelier-enter space-y-4">
            {resumen && (
              <div className="grid grid-cols-3 gap-3 rounded-xl border border-[#CDC6BA]/60 bg-[#FBF3E6]/70 p-3 text-sm dark:border-[#2B3B4E] dark:bg-[#162436]">
                <div>
                  <p className="text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                    Total pedido
                  </p>
                  <p className="font-semibold tabular-nums text-[#1E1B14] dark:text-[#EDF2F7]">
                    ${resumen.totalAcordado.toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                    Pagado
                  </p>
                  <p className="font-semibold tabular-nums text-[#1F6E43] dark:text-[#7CE0A6]">
                    ${resumen.totalPagado.toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                    Pendiente
                  </p>
                  <p className="font-semibold tabular-nums text-[#7C5730] dark:text-[#EEBD8E]">
                    ${resumen.saldoPendiente.toFixed(2)}
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#4B463E] dark:text-[#B4C0CE]">
                {pagos.length}{" "}
                {pagos.length === 1
                  ? "movimiento registrado"
                  : "movimientos registrados"}
              </p>
              {saldoPendiente > 0 && (
                <Button
                  type="button"
                  size="sm"
                  variant={showForm ? "outline" : "default"}
                  onClick={() => (showForm ? setShowForm(false) : abrirFormulario())}
                  className="gap-1.5"
                >
                  {showForm ? (
                    <>
                      <X className="h-3.5 w-3.5" />
                      Cancelar
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" />
                      Registrar pago
                    </>
                  )}
                </Button>
              )}
            </div>

            {showForm ? (
              <form
                onSubmit={onRegistrarSubmit}
                className="animate-atelier-enter space-y-4 rounded-xl border border-[#CDC6BA]/70 bg-white p-4 dark:border-[#2B3B4E] dark:bg-[#111C2B]"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="pago-monto">Monto ($) *</Label>
                    <Input
                      id="pago-monto"
                      type="number"
                      step="0.01"
                      min="0.01"
                      aria-invalid={Boolean(fieldErrors.monto)}
                      value={monto}
                      onChange={(e) => {
                        setMonto(e.target.value);
                        setFieldErrors((prev) => ({ ...prev, monto: "" }));
                      }}
                      className="h-11 rounded-[10px]"
                    />
                    {fieldErrors.monto && (
                      <p className="text-xs text-[#BA1A1A] dark:text-[#FFB4AB]">
                        {fieldErrors.monto}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="pago-tipo">Tipo</Label>
                    <Select
                      value={tipo}
                      onValueChange={(v) => setTipo(v as TipoPago)}
                    >
                      <SelectTrigger id="pago-tipo">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Anticipo">Anticipo</SelectItem>
                        <SelectItem value="Abono">Abono</SelectItem>
                        <SelectItem value="Liquidacion">Liquidación</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="pago-metodo">Método</Label>
                    <Select
                      value={metodo}
                      onValueChange={(v) => setMetodo(v as MetodoPago)}
                    >
                      <SelectTrigger id="pago-metodo">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Efectivo">Efectivo</SelectItem>
                        <SelectItem value="Transferencia">
                          Transferencia
                        </SelectItem>
                        <SelectItem value="Tarjeta">Tarjeta</SelectItem>
                        <SelectItem value="Otro">Otro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="pago-referencia">Referencia (opcional)</Label>
                  <Input
                    id="pago-referencia"
                    value={referencia}
                    aria-invalid={Boolean(fieldErrors.referencia)}
                    onChange={(e) => setReferencia(e.target.value)}
                    placeholder="Ej. Comprobante #4521 o transferencia bancaria"
                    className="h-11 rounded-[10px]"
                  />
                  {fieldErrors.referencia && (
                    <p className="text-xs text-[#BA1A1A] dark:text-[#FFB4AB]">
                      {fieldErrors.referencia}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="pago-obs">Notas (opcional)</Label>
                  <Textarea
                    id="pago-obs"
                    rows={2}
                    value={observaciones}
                    aria-invalid={Boolean(fieldErrors.observaciones)}
                    onChange={(e) => setObservaciones(e.target.value)}
                    placeholder="Detalle adicional del pago..."
                  />
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  {saldoPendiente > 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setMonto(saldoPendiente.toFixed(2));
                        setTipo("Liquidacion");
                      }}
                    >
                      Usar saldo completo (${saldoPendiente.toFixed(2)})
                    </Button>
                  )}
                  <Button type="submit" disabled={isSaving} className="ml-auto">
                    {isSaving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Guardando...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        Guardar pago
                      </>
                    )}
                  </Button>
                </div>
              </form>
            ) : pagos.length === 0 ? (
              <EmptyState
                icon={Receipt}
                title="Sin pagos registrados"
                description="Registra el anticipo o primer abono para llevar el control del saldo de este pedido."
              />
            ) : (
              <div className="animate-atelier-stagger space-y-2.5">
                {pagos.map((pago) => {
                  const isAnulado = pago.estado === "Anulado";
                  const isConfirmingVoid = anulandoPagoId === pago.id;

                  return (
                    <div
                      key={pago.id}
                      className={`rounded-xl border p-3.5 text-sm transition-colors ${
                        isAnulado
                          ? "border-[#CDC6BA]/50 bg-[#EFE7DB]/40 opacity-80 dark:border-[#2B3B4E]/50 dark:bg-[#0B131E]/50"
                          : "border-[#CDC6BA]/70 bg-white dark:border-[#2B3B4E] dark:bg-[#111C2B]"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-base font-semibold tabular-nums ${
                                isAnulado
                                  ? "line-through text-[#4B463E] dark:text-[#B4C0CE]"
                                  : "text-[#1E1B14] dark:text-[#EDF2F7]"
                              }`}
                            >
                              ${pago.monto.toFixed(2)}
                            </span>
                            <Badge variant="outline">
                              {TIPO_LABELS[pago.tipo]}
                            </Badge>
                            <Badge variant="secondary">
                              {METODO_LABELS[pago.metodo]}
                            </Badge>
                            <Badge
                              variant="outline"
                              className={
                                isAnulado
                                  ? "border-[#BA1A1A]/40 bg-[#FFDAD6] text-[#410002] dark:border-[#FFB4AB]/40 dark:bg-[#93000A]/50 dark:text-[#FFDAD6]"
                                  : "border-[#1F6E43]/40 bg-[#1F6E43]/10 text-[#1F6E43] dark:border-[#3DA86E]/40 dark:bg-[#1F6E43]/20 dark:text-[#7CE0A6]"
                              }
                            >
                              {isAnulado ? "Anulado" : "Confirmado"}
                            </Badge>
                          </div>

                          <p className="text-xs tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
                            {new Date(pago.fechaPago).toLocaleString()}
                            {pago.registradoPorNombre
                              ? ` · Por ${pago.registradoPorNombre}`
                              : ""}
                            {pago.referencia ? ` · Ref: ${pago.referencia}` : ""}
                          </p>

                          {pago.observaciones && (
                            <p className="text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                              {pago.observaciones}
                            </p>
                          )}

                          {isAnulado && pago.motivoAnulacion && (
                            <p className="mt-1 rounded-md bg-[#FFDAD6]/60 px-2 py-1 text-xs text-[#410002] dark:bg-[#93000A]/40 dark:text-[#FFDAD6]">
                              Anulado: {pago.motivoAnulacion}
                              {pago.anuladoPorNombre
                                ? ` (${pago.anuladoPorNombre})`
                                : ""}
                            </p>
                          )}
                        </div>

                        {!isAnulado && canAnular && !isConfirmingVoid && (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setAnulandoPagoId(pago.id);
                              setMotivoAnulacion("");
                              setMotivoError("");
                            }}
                            className="h-8 gap-1 text-xs text-[#BA1A1A] hover:bg-[#FFDAD6]/50 hover:text-[#410002] dark:text-[#FFB4AB] dark:hover:bg-[#93000A]/40"
                          >
                            <Ban className="h-3.5 w-3.5" />
                            Anular
                          </Button>
                        )}
                      </div>

                      {isConfirmingVoid && (
                        <div className="animate-atelier-enter mt-3 space-y-2 border-t border-[#CDC6BA]/50 pt-3 dark:border-[#2B3B4E]/50">
                          <div className="space-y-1.5">
                            <Label htmlFor={`motivo-${pago.id}`}>
                              Motivo de anulación *
                            </Label>
                            <Input
                              id={`motivo-${pago.id}`}
                              value={motivoAnulacion}
                              aria-invalid={Boolean(motivoError)}
                              onChange={(e) => {
                                setMotivoAnulacion(e.target.value);
                                setMotivoError("");
                              }}
                              placeholder="Ej. Registro duplicado o monto incorrecto"
                              className="h-11 rounded-[10px]"
                            />
                            {motivoError && (
                              <p className="text-xs text-[#BA1A1A] dark:text-[#FFB4AB]">
                                {motivoError}
                              </p>
                            )}
                          </div>
                          <div className="flex justify-end gap-2">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => setAnulandoPagoId(null)}
                            >
                              Cancelar
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="destructive"
                              disabled={isAnulando}
                              onClick={() => void onConfirmarAnulacion(pago)}
                            >
                              {isAnulando ? (
                                <>
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  Anulando...
                                </>
                              ) : (
                                "Confirmar anulación"
                              )}
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
