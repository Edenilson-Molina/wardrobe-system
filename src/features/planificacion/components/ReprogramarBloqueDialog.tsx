import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarClock, Loader2 } from "lucide-react";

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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ACTIVIDAD_LABELS } from "@/features/produccion/components/ProduccionHelpers";
import { getApiErrorMessage } from "@/utils/apiError";
import {
  ReprogramarBloqueFormValues,
  reprogramarBloqueSchema,
} from "../schemas/planificacion.schema";
import { reprogramarBloqueService } from "../services/planificacion.services";
import {
  BloquePlanificadoResponse,
  PlanProduccionDetalleResponse,
} from "../types/planificacion.interface";
import { getWeekDays } from "./PlanificacionHelpers";

interface ReprogramarBloqueDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  planId: string;
  semanaInicio: string;
  bloque: BloquePlanificadoResponse | null;
  onUpdated: (updated: PlanProduccionDetalleResponse) => void;
}

export function ReprogramarBloqueDialog({
  open,
  onOpenChange,
  planId,
  semanaInicio,
  bloque,
  onUpdated,
}: ReprogramarBloqueDialogProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const weekDays = getWeekDays(semanaInicio);

  const form = useForm<ReprogramarBloqueFormValues>({
    resolver: zodResolver(reprogramarBloqueSchema),
    mode: "onTouched",
    defaultValues: {
      fecha: "",
      minutosPlanificados: 60,
      estado: "Pendiente",
      notas: "",
    },
  });

  useEffect(() => {
    if (open && bloque) {
      setErrorMsg("");
      form.reset({
        fecha: bloque.fecha,
        minutosPlanificados: bloque.minutosPlanificados,
        estado: bloque.estado,
        notas: bloque.notas ?? "",
      });
    }
  }, [open, bloque, form]);

  const onSubmit = async (values: ReprogramarBloqueFormValues) => {
    if (!bloque) return;
    try {
      setIsSaving(true);
      setErrorMsg("");
      const { data } = await reprogramarBloqueService(planId, bloque.id, {
        fecha: values.fecha,
        minutosPlanificados: values.minutosPlanificados,
        estado: values.estado,
        notas: values.notas?.trim() || null,
      });
      onUpdated(data);
      onOpenChange(false);
    } catch (error) {
      setErrorMsg(
        getApiErrorMessage(error, "No fue posible ajustar el bloque.")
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
            <CalendarClock className="h-5 w-5 text-[#7C5730] dark:text-[#EEBD8E]" />
            Ajustar bloque
          </DialogTitle>
          {bloque && (
            <DialogDescription>
              {bloque.correlativo} · {bloque.nombrePrenda} ·{" "}
              {ACTIVIDAD_LABELS[bloque.actividad]}
            </DialogDescription>
          )}
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            noValidate
            className="space-y-4"
          >
            {errorMsg && (
              <ErrorBanner message={errorMsg} onDismiss={() => setErrorMsg("")} />
            )}

            <FormField
              control={form.control}
              name="fecha"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>Día asignado *</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className="h-11">
                        <SelectValue placeholder="Selecciona un día" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {weekDays.map((d) => (
                        <SelectItem key={d.fecha} value={d.fecha}>
                          {d.label} ({d.fecha})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="minutosPlanificados"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel>Minutos planificados *</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="number"
                        min={1}
                        step={5}
                        onChange={(e) =>
                          field.onChange(
                            e.target.value === "" ? 0 : Number(e.target.value)
                          )
                        }
                        className="h-11 tabular-nums"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="estado"
                render={({ field }) => (
                  <FormItem className="space-y-1.5">
                    <FormLabel>Estado</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="h-11">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Pendiente">Pendiente</SelectItem>
                        <SelectItem value="EnCurso">En curso</SelectItem>
                        <SelectItem value="Completado">Completado</SelectItem>
                        <SelectItem value="Reprogramado">Reprogramado</SelectItem>
                        <SelectItem value="Cancelado">Cancelado</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="notas"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>Notas (opcional)</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={2}
                      placeholder="Motivo del ajuste o indicación para el taller"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                className="bg-[#142334] text-white hover:bg-[#1E3148] dark:bg-[#264363] dark:hover:bg-[#273A54]"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  "Guardar ajuste"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
