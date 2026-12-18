import { FormEvent, useEffect, useState } from "react";
import { Loader2, SkipForward } from "lucide-react";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getApiErrorMessage } from "@/utils/apiError";
import { omitirTareaSchema } from "../schemas/produccion.schema";
import { omitirTareaService } from "../services/produccion.services";
import { TareaProduccionResponse } from "../types/produccion.interface";
import { ACTIVIDAD_LABELS } from "./ProduccionHelpers";

interface OmitirTareaDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tarea: TareaProduccionResponse | null;
  contextoLabel?: string;
  onCompleted: () => Promise<void> | void;
}

export function OmitirTareaDialog({
  open,
  onOpenChange,
  tarea,
  contextoLabel,
  onCompleted,
}: OmitirTareaDialogProps) {
  const [motivo, setMotivo] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [apiError, setApiError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setMotivo("");
      setFieldError("");
      setApiError("");
    }
  }, [open, tarea?.id]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!tarea) return;

    setFieldError("");
    setApiError("");

    const parsed = omitirTareaSchema.safeParse({ motivo });
    if (!parsed.success) {
      setFieldError(
        parsed.error.issues[0]?.message ?? "Indica el motivo de omisión."
      );
      return;
    }

    try {
      setIsSaving(true);
      await omitirTareaService(tarea.id, { motivo: parsed.data.motivo });
      onOpenChange(false);
      await onCompleted();
    } catch (error) {
      setApiError(
        getApiErrorMessage(error, "No fue posible omitir la actividad.")
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-['Crimson_Pro',serif] text-2xl">
            <SkipForward className="h-5 w-5 text-[#7C5730] dark:text-[#EEBD8E]" />
            Omitir actividad
          </DialogTitle>
          <DialogDescription>
            {tarea ? ACTIVIDAD_LABELS[tarea.actividad] : "Actividad"}
            {contextoLabel ? ` · ${contextoLabel}` : ""}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4">
          {apiError && <ErrorBanner message={apiError} />}

          <div className="space-y-1.5">
            <Label htmlFor="omitir-motivo">Justificación *</Label>
            <Textarea
              id="omitir-motivo"
              rows={3}
              value={motivo}
              aria-invalid={Boolean(fieldError)}
              onChange={(e) => {
                setMotivo(e.target.value);
                setFieldError("");
              }}
              placeholder="Ej. El cliente no requiere prueba intermedia por medidas estándar."
            />
            {fieldError && (
              <p className="text-xs text-[#BA1A1A] dark:text-[#FFB4AB]">
                {fieldError}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Guardando...
                </>
              ) : (
                "Confirmar omisión"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
