import { FormEvent, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TipoPrendaResponse } from "@/features/catalogo/types/catalogo.interface";
import { registrarMedidaService } from "@/features/clientes/services/clientes.services";
import { MedidaDestinatario } from "@/features/clientes/types/clientes.interface";
import { formatMedidaLabel } from "@/lib/utils";
import { getApiErrorMessage } from "@/utils/apiError";
import { CotizacionDetalleItemResponse } from "../types/cotizaciones.interface";

interface TomarMedidasModalProps {
  clienteId: string;
  target: CotizacionDetalleItemResponse | null;
  tipoPrenda?: TipoPrendaResponse;
  medidaExistente: MedidaDestinatario | null;
  onClose: () => void;
  onSaved: (destinatarioId: string, medida: MedidaDestinatario) => void;
}

export function TomarMedidasModal({
  clienteId,
  target,
  tipoPrenda,
  medidaExistente,
  onClose,
  onSaved,
}: TomarMedidasModalProps) {
  const [lugarToma, setLugarToma] = useState("Taller");
  const [valoresMedidas, setValoresMedidas] = useState<Record<string, string>>(
    {}
  );
  const [medidaFieldErrors, setMedidaFieldErrors] = useState<
    Record<string, boolean>
  >({});
  const [medidaError, setMedidaError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const campos = tipoPrenda?.esquemaActivo?.camposRequeridos ?? [];
  const unidad = tipoPrenda?.esquemaActivo?.unidad ?? "cm";

  useEffect(() => {
    if (!target) return;
    setMedidaFieldErrors({});
    setMedidaError("");
    const precargados: Record<string, string> = {};
    for (const campo of campos) {
      precargados[campo] = medidaExistente?.valores[campo]
        ? String(medidaExistente.valores[campo])
        : "";
    }
    setValoresMedidas(precargados);
    setLugarToma(medidaExistente?.lugarToma ?? "Taller");
  }, [target, medidaExistente, campos.join(",")]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!target) return;

    const valoresNumericos: Record<string, number> = {};
    const errors: Record<string, boolean> = {};
    for (const campo of campos) {
      const val = Number(valoresMedidas[campo]);
      if (!valoresMedidas[campo] || Number.isNaN(val) || val <= 0) {
        errors[campo] = true;
      } else {
        valoresNumericos[campo] = val;
      }
    }

    if (Object.keys(errors).length > 0) {
      setMedidaFieldErrors(errors);
      setMedidaError("Completa los campos marcados con valores mayores a 0.");
      return;
    }

    try {
      setIsSaving(true);
      setMedidaError("");
      const { data } = await registrarMedidaService(
        clienteId,
        target.destinatarioId,
        {
          tipoPrendaId: target.tipoPrendaId,
          valores: valoresNumericos,
          lugarToma,
          notas: null,
        }
      );
      onSaved(target.destinatarioId, data);
      onClose();
    } catch (error: unknown) {
      console.error("Error guardando medidas:", error);
      setMedidaError(
        getApiErrorMessage(error, "No fue posible guardar las medidas.")
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={Boolean(target)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>
            Tomar medidas · {target?.tipoPrendaNombre}
          </DialogTitle>
          <DialogDescription>
            Destinatario: {target?.destinatarioNombre} (valores en {unidad}).
          </DialogDescription>
        </DialogHeader>

        {medidaError && (
          <p className="rounded-lg border border-[#BA1A1A]/40 bg-[#FFDAD6] px-3 py-2 text-xs font-medium text-[#410002] dark:border-[#FFB4AB]/40 dark:bg-[#93000A]/50 dark:text-[#FFDAD6]">
            {medidaError}
          </p>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="flex flex-col gap-2">
            <Label className="block text-xs uppercase tracking-[0.06em] text-[#4B463E] dark:text-[#B4C0CE]">
              Lugar de toma
            </Label>
            <div className="inline-flex w-fit rounded-[10px] border border-[#CDC6BA] bg-white p-0.5 dark:border-[#2B3B4E] dark:bg-[#111C2B]">
              {(["Taller", "Domicilio"] as const).map((lugar) => (
                <Button
                  key={lugar}
                  type="button"
                  size="sm"
                  variant={lugarToma === lugar ? "default" : "ghost"}
                  className="h-8 rounded-[8px] px-3 text-xs"
                  onClick={() => setLugarToma(lugar)}
                >
                  {lugar}
                </Button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {campos.map((campo) => (
              <div key={campo} className="space-y-1">
                <Label
                  htmlFor={`modal-medida-${campo}`}
                  className="text-xs text-[#4B463E] dark:text-[#B4C0CE]"
                >
                  {formatMedidaLabel(campo)}
                </Label>
                <div className="relative flex items-center">
                  <Input
                    id={`modal-medida-${campo}`}
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    min="0.1"
                    placeholder="0"
                    aria-invalid={Boolean(medidaFieldErrors[campo])}
                    value={valoresMedidas[campo] ?? ""}
                    onChange={(e) => {
                      setMedidaFieldErrors((prev) => ({
                        ...prev,
                        [campo]: false,
                      }));
                      setValoresMedidas((prev) => ({
                        ...prev,
                        [campo]: e.target.value,
                      }));
                    }}
                    className="h-10 rounded-[10px] pr-9 tabular-nums"
                  />
                  <span className="pointer-events-none absolute right-3 text-xs text-muted-foreground">
                    {unidad}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? (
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
  );
}
