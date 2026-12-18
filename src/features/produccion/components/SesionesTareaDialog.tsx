import { FormEvent, useEffect, useState } from "react";
import { Clock, Edit3, Loader2, X } from "lucide-react";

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
import { PERMISSIONS } from "@/constants/permissions";
import { useSessionStore } from "@/store/session.store";
import { getApiErrorMessage } from "@/utils/apiError";
import { corregirSesionSchema } from "../schemas/produccion.schema";
import { corregirSesionService } from "../services/produccion.services";
import {
  SesionTrabajoResponse,
  TareaProduccionResponse,
} from "../types/produccion.interface";
import { ACTIVIDAD_LABELS, formatMinutos } from "./ProduccionHelpers";

interface SesionesTareaDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tarea: TareaProduccionResponse | null;
  contextoLabel?: string;
  onUpdated: () => Promise<void> | void;
}

const toLocalInputValue = (iso?: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
};

export function SesionesTareaDialog({
  open,
  onOpenChange,
  tarea,
  contextoLabel,
  onUpdated,
}: SesionesTareaDialogProps) {
  const canCorregir = useSessionStore((state) =>
    state.hasPermission(PERMISSIONS.TIEMPOS_CORREGIR)
  );

  const [editSesion, setEditSesion] = useState<SesionTrabajoResponse | null>(
    null
  );
  const [nuevoInicio, setNuevoInicio] = useState("");
  const [nuevoFin, setNuevoFin] = useState("");
  const [motivo, setMotivo] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setEditSesion(null);
      setFieldErrors({});
      setApiError("");
    }
  }, [open, tarea?.id]);

  const abrirEdicion = (sesion: SesionTrabajoResponse) => {
    setEditSesion(sesion);
    setNuevoInicio(toLocalInputValue(sesion.inicio));
    setNuevoFin(toLocalInputValue(sesion.fin));
    setMotivo("");
    setFieldErrors({});
    setApiError("");
  };

  const onCorregirSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editSesion) return;

    setFieldErrors({});
    setApiError("");

    const parsed = corregirSesionSchema.safeParse({
      nuevoInicio,
      nuevoFin,
      motivo,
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
      await corregirSesionService(editSesion.id, {
        nuevoInicio: new Date(parsed.data.nuevoInicio).toISOString(),
        nuevoFin: new Date(parsed.data.nuevoFin).toISOString(),
        motivo: parsed.data.motivo,
      });
      setEditSesion(null);
      await onUpdated();
    } catch (error) {
      setApiError(
        getApiErrorMessage(error, "No fue posible corregir la sesión.")
      );
    } finally {
      setIsSaving(false);
    }
  };

  const sesiones = tarea?.sesiones ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[88vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-xl">
        <DialogHeader className="shrink-0 px-6 pt-6 pb-3">
          <DialogTitle className="flex items-center gap-2 font-['Crimson_Pro',serif] text-2xl">
            <Clock className="h-5 w-5 text-[#7C5730] dark:text-[#EEBD8E]" />
            Sesiones de trabajo
          </DialogTitle>
          <DialogDescription>
            {tarea ? ACTIVIDAD_LABELS[tarea.actividad] : "Actividad"}
            {tarea && tarea.ciclo > 1 ? ` (Ciclo ${tarea.ciclo})` : ""}
            {contextoLabel ? ` · ${contextoLabel}` : ""}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 space-y-4 overflow-y-auto px-6 pt-1 pb-6">
          {apiError && <ErrorBanner message={apiError} />}

          {editSesion && (
            <form
              onSubmit={onCorregirSubmit}
              className="animate-atelier-enter space-y-3 rounded-xl border border-[#CDC6BA]/70 bg-[#FBF3E6]/60 p-4 dark:border-[#2B3B4E] dark:bg-[#162436]"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#7C5730] dark:text-[#EEBD8E]">
                  Corrección auditada de tiempo
                </p>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7"
                  onClick={() => setEditSesion(null)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="cor-inicio">Inicio *</Label>
                  <Input
                    id="cor-inicio"
                    type="datetime-local"
                    value={nuevoInicio}
                    aria-invalid={Boolean(fieldErrors.nuevoInicio)}
                    onChange={(e) => setNuevoInicio(e.target.value)}
                    className="h-11 rounded-[10px]"
                  />
                  {fieldErrors.nuevoInicio && (
                    <p className="text-xs text-[#BA1A1A] dark:text-[#FFB4AB]">
                      {fieldErrors.nuevoInicio}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cor-fin">Fin *</Label>
                  <Input
                    id="cor-fin"
                    type="datetime-local"
                    value={nuevoFin}
                    aria-invalid={Boolean(fieldErrors.nuevoFin)}
                    onChange={(e) => setNuevoFin(e.target.value)}
                    className="h-11 rounded-[10px]"
                  />
                  {fieldErrors.nuevoFin && (
                    <p className="text-xs text-[#BA1A1A] dark:text-[#FFB4AB]">
                      {fieldErrors.nuevoFin}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cor-motivo">Motivo de corrección *</Label>
                <Input
                  id="cor-motivo"
                  value={motivo}
                  aria-invalid={Boolean(fieldErrors.motivo)}
                  onChange={(e) => setMotivo(e.target.value)}
                  placeholder="Ej. Se olvidó pausar al finalizar la jornada"
                  className="h-11 rounded-[10px]"
                />
                {fieldErrors.motivo && (
                  <p className="text-xs text-[#BA1A1A] dark:text-[#FFB4AB]">
                    {fieldErrors.motivo}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setEditSesion(null)}
                >
                  Cancelar
                </Button>
                <Button type="submit" size="sm" disabled={isSaving}>
                  {isSaving ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Guardando...
                    </>
                  ) : (
                    "Guardar corrección"
                  )}
                </Button>
              </div>
            </form>
          )}

          {sesiones.length === 0 ? (
            <EmptyState
              icon={Clock}
              title="Sin sesiones registradas"
              description="Inicia una sesión de trabajo cuando comiences esta actividad."
            />
          ) : (
            <div className="animate-atelier-stagger space-y-2.5">
              {sesiones.map((s) => (
                <div
                  key={s.id}
                  className="rounded-xl border border-[#CDC6BA]/70 bg-white p-3.5 text-sm dark:border-[#2B3B4E] dark:bg-[#111C2B]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold tabular-nums text-[#1E1B14] dark:text-[#EDF2F7]">
                          {s.fin
                            ? formatMinutos(s.minutosEfectivos ?? 0)
                            : "En curso"}
                        </span>
                        <Badge variant="outline">{s.origen}</Badge>
                      </div>
                      <p className="text-xs tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
                        {new Date(s.inicio).toLocaleString()}
                        {s.fin ? ` → ${new Date(s.fin).toLocaleTimeString()}` : ""}
                        {s.registradoPorNombre ? ` · ${s.registradoPorNombre}` : ""}
                      </p>
                      {s.motivoCorreccion && (
                        <p className="rounded-md bg-[#FFEEE0]/70 px-2 py-1 text-xs text-[#472A06] dark:bg-[#332414]/60 dark:text-[#FFDCBD]">
                          Corregido: {s.motivoCorreccion}
                          {s.corregidoPorNombre ? ` (${s.corregidoPorNombre})` : ""}
                        </p>
                      )}
                    </div>

                    {s.fin && canCorregir && !editSesion && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => abrirEdicion(s)}
                        className="h-8 gap-1 text-xs"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Corregir
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
