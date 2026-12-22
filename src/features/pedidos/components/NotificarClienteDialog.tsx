import { useEffect, useState } from "react";
import { Check, Copy, ExternalLink, Loader2, Send } from "lucide-react";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { getApiErrorMessage } from "@/utils/apiError";
import {
  getNotificacionesPedidoService,
  registrarEventoNotificacionService,
} from "../services/pedidos.services";
import { NotificacionesPedidoResponse } from "../types/pedidos.interface";

interface NotificarClienteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pedidoId: string;
}

export function NotificarClienteDialog({
  open,
  onOpenChange,
  pedidoId,
}: NotificarClienteDialogProps) {
  const [data, setData] = useState<NotificacionesPedidoResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [selectedCodigo, setSelectedCodigo] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const cargar = async () => {
      try {
        setIsLoading(true);
        setErrorMsg("");
        setCopied(false);
        const res = await getNotificacionesPedidoService(pedidoId);
        setData(res.data);
        if (res.data.sugeridos.length > 0) {
          setSelectedCodigo(res.data.sugeridos[0].codigoPlantilla);
          setMensaje(res.data.sugeridos[0].mensajeRenderizado);
        }
      } catch (error) {
        setErrorMsg(
          getApiErrorMessage(
            error,
            "No fue posible cargar las plantillas de notificación."
          )
        );
      } finally {
        setIsLoading(false);
      }
    };
    void cargar();
  }, [open, pedidoId]);

  const onChangePlantilla = (codigo: string) => {
    setSelectedCodigo(codigo);
    const found = data?.sugeridos.find((s) => s.codigoPlantilla === codigo);
    if (found) setMensaje(found.mensajeRenderizado);
  };

  const registrarYCopiar = async () => {
    if (!data || !mensaje.trim()) return;
    try {
      await navigator.clipboard.writeText(mensaje.trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      const evento = await registrarEventoNotificacionService(pedidoId, {
        codigoPlantilla: selectedCodigo || "MANUAL",
        contenidoGenerado: mensaje.trim(),
        canal: "Manual",
      });
      setData((prev) =>
        prev ? { ...prev, historial: [evento.data, ...prev.historial] } : prev
      );
    } catch (error) {
      setErrorMsg(
        getApiErrorMessage(error, "No fue posible copiar o registrar el aviso.")
      );
    }
  };

  const abrirWhatsApp = async () => {
    if (!data || !mensaje.trim()) return;
    const digits = (data.clienteTelefono ?? "").replace(/\D/g, "");
    const url = digits
      ? `https://wa.me/${digits}?text=${encodeURIComponent(mensaje.trim())}`
      : `https://wa.me/?text=${encodeURIComponent(mensaje.trim())}`;
    window.open(url, "_blank", "noopener,noreferrer");
    try {
      const evento = await registrarEventoNotificacionService(pedidoId, {
        codigoPlantilla: selectedCodigo || "MANUAL",
        contenidoGenerado: mensaje.trim(),
        canal: "WhatsApp",
      });
      setData((prev) =>
        prev ? { ...prev, historial: [evento.data, ...prev.historial] } : prev
      );
    } catch {
      // No bloquear apertura de WhatsApp si falla auditoría
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[88vh] flex-col gap-0 overflow-hidden p-0 pb-5 sm:max-w-xl">
        <DialogHeader className="shrink-0 px-6 pt-6 pb-3">
          <DialogTitle className="flex items-center gap-2 font-['Crimson_Pro',serif] text-2xl">
            <Send className="h-5 w-5 text-[#7C5730] dark:text-[#EEBD8E]" />
            Notificar al cliente
          </DialogTitle>
          <DialogDescription>
            {data
              ? `${data.correlativo} · ${data.clienteNombre}${
                  data.clienteTelefono ? ` · ${data.clienteTelefono}` : ""
                }`
              : "Plantillas listas para enviar o copiar."}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 space-y-4 overflow-y-auto px-6 pt-2 pb-2">
          {errorMsg && (
            <ErrorBanner message={errorMsg} onDismiss={() => setErrorMsg("")} />
          )}

          {isLoading ? (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Cargando plantillas...</span>
            </div>
          ) : (
            data && (
              <>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium uppercase tracking-[0.06em] text-[#4B463E] dark:text-[#B4C0CE]">
                    Plantilla
                  </label>
                  <Select value={selectedCodigo} onValueChange={onChangePlantilla}>
                    <SelectTrigger className="h-11">
                      <SelectValue placeholder="Selecciona una plantilla" />
                    </SelectTrigger>
                    <SelectContent>
                      {data.sugeridos.map((s) => (
                        <SelectItem
                          key={s.codigoPlantilla}
                          value={s.codigoPlantilla}
                        >
                          {s.titulo}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium uppercase tracking-[0.06em] text-[#4B463E] dark:text-[#B4C0CE]">
                    Mensaje
                  </label>
                  <Textarea
                    value={mensaje}
                    onChange={(e) => setMensaje(e.target.value)}
                    rows={4}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void registrarYCopiar()}
                    className="gap-2"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 text-[#1F6E43]" />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        Copiar mensaje
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    onClick={() => void abrirWhatsApp()}
                    className="gap-2 bg-[#1F6E43] text-white hover:bg-[#185634]"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Abrir en WhatsApp
                  </Button>
                </div>

                {data.historial.length > 0 && (
                  <div className="space-y-2 border-t border-[#CDC6BA]/50 pt-3 dark:border-[#2B3B4E]/50">
                    <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#7C5730] dark:text-[#EEBD8E]">
                      Avisos registrados ({data.historial.length})
                    </p>
                    <div className="space-y-2">
                      {data.historial.map((h) => (
                        <div
                          key={h.id}
                          className="rounded-lg border border-[#CDC6BA]/50 bg-[#FBF3E6]/40 p-2.5 text-xs dark:border-[#2B3B4E]/50 dark:bg-[#162436]/50"
                        >
                          <div className="mb-1 flex items-center justify-between gap-2">
                            <Badge variant="outline">{h.canal}</Badge>
                            <span className="tabular-nums text-muted-foreground">
                              {new Date(h.fechaCreacion).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-[#1E1B14] dark:text-[#EDF2F7]">
                            {h.contenidoGenerado}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
