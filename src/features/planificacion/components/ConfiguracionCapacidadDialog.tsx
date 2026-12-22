import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, Loader2, SlidersHorizontal } from "lucide-react";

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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ACTIVIDAD_LABELS } from "@/features/produccion/components/ProduccionHelpers";
import { getApiErrorMessage } from "@/utils/apiError";
import {
  CapacidadFormValues,
  capacidadSchema,
} from "../schemas/planificacion.schema";
import {
  actualizarCapacidadService,
  actualizarDisponibilidadesService,
} from "../services/planificacion.services";
import {
  ConfiguracionPlanificacionResponse,
  DisponibilidadEtapaItemRequest,
} from "../types/planificacion.interface";
import { ACTIVIDADES_ORDEN, DIAS_ORDEN } from "./PlanificacionHelpers";

interface ConfiguracionCapacidadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  config: ConfiguracionPlanificacionResponse | null;
  canEdit: boolean;
  onSaved: (updated: ConfiguracionPlanificacionResponse) => void;
}

export function ConfiguracionCapacidadDialog({
  open,
  onOpenChange,
  config,
  canEdit,
  onSaved,
}: ConfiguracionCapacidadDialogProps) {
  const [tab, setTab] = useState<"capacidad" | "disponibilidad">("capacidad");
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [disponibilidadesDraft, setDisponibilidadesDraft] = useState<
    DisponibilidadEtapaItemRequest[]
  >([]);

  const form = useForm<CapacidadFormValues>({
    resolver: zodResolver(capacidadSchema),
    mode: "onTouched",
    defaultValues: {
      capacidadPuntosSemanal: 20,
      metaPrendasSemanal: 6,
      puntosBasica: 1,
      puntosMedia: 2,
      puntosAlta: 3,
      minutosBasica: 90,
      minutosMedia: 150,
      minutosAlta: 240,
    },
  });

  useEffect(() => {
    if (open && config) {
      setErrorMsg("");
      form.reset({
        capacidadPuntosSemanal: config.capacidad.capacidadPuntosSemanal,
        metaPrendasSemanal: config.capacidad.metaPrendasSemanal,
        puntosBasica: config.capacidad.puntosBasica,
        puntosMedia: config.capacidad.puntosMedia,
        puntosAlta: config.capacidad.puntosAlta,
        minutosBasica: config.capacidad.minutosBasica,
        minutosMedia: config.capacidad.minutosMedia,
        minutosAlta: config.capacidad.minutosAlta,
      });
      setDisponibilidadesDraft(
        config.disponibilidades.map((d) => ({
          actividad: d.actividad,
          diaSemana: d.diaSemana,
          minutosDisponibles: d.minutosDisponibles,
          activa: d.activa,
        }))
      );
    }
  }, [open, config, form]);

  const onSaveCapacidad = async (values: CapacidadFormValues) => {
    try {
      setIsSaving(true);
      setErrorMsg("");
      const { data } = await actualizarCapacidadService(values);
      onSaved(data);
      onOpenChange(false);
    } catch (error) {
      setErrorMsg(
        getApiErrorMessage(
          error,
          "No fue posible guardar la configuración de capacidad."
        )
      );
    } finally {
      setIsSaving(false);
    }
  };

  const onSaveDisponibilidades = async () => {
    try {
      setIsSaving(true);
      setErrorMsg("");
      const { data } = await actualizarDisponibilidadesService(
        disponibilidadesDraft
      );
      onSaved(data);
      onOpenChange(false);
    } catch (error) {
      setErrorMsg(
        getApiErrorMessage(
          error,
          "No fue posible guardar la disponibilidad por actividad."
        )
      );
    } finally {
      setIsSaving(false);
    }
  };

  const toggleDia = (
    actividad: DisponibilidadEtapaItemRequest["actividad"],
    diaSemana: DisponibilidadEtapaItemRequest["diaSemana"]
  ) => {
    setDisponibilidadesDraft((prev) =>
      prev.map((item) => {
        if (item.actividad !== actividad || item.diaSemana !== diaSemana) {
          return item;
        }
        const nextActiva = !item.activa;
        return {
          ...item,
          activa: nextActiva,
          minutosDisponibles:
            nextActiva && item.minutosDisponibles === 0
              ? 120
              : item.minutosDisponibles,
        };
      })
    );
  };

  const updateMinutos = (
    actividad: DisponibilidadEtapaItemRequest["actividad"],
    diaSemana: DisponibilidadEtapaItemRequest["diaSemana"],
    raw: string
  ) => {
    const val = Math.max(0, Number(raw) || 0);
    setDisponibilidadesDraft((prev) =>
      prev.map((item) =>
        item.actividad === actividad && item.diaSemana === diaSemana
          ? { ...item, minutosDisponibles: val, activa: val > 0 ? item.activa : false }
          : item
      )
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[88vh] flex-col gap-0 overflow-hidden p-0 pb-5 sm:max-w-3xl">
        <DialogHeader className="shrink-0 px-6 pt-6 pb-3">
          <DialogTitle className="flex items-center gap-2 font-['Crimson_Pro',serif] text-2xl">
            <SlidersHorizontal className="h-5 w-5 text-[#7C5730] dark:text-[#EEBD8E]" />
            Capacidad y días de taller
          </DialogTitle>
          <DialogDescription>
            Define puntos por complejidad, meta semanal y días habilitados para
            cada etapa del flujo.
          </DialogDescription>
        </DialogHeader>

        <Tabs
          value={tab}
          onValueChange={(v) => setTab(v as "capacidad" | "disponibilidad")}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="shrink-0 border-b border-[#CDC6BA]/50 px-6 pb-3 dark:border-[#2B3B4E]/50">
            <TabsList className="grid w-full grid-cols-2 sm:w-96">
              <TabsTrigger value="capacidad" className="gap-1.5">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Capacidad y puntos
              </TabsTrigger>
              <TabsTrigger value="disponibilidad" className="gap-1.5">
                <CalendarDays className="h-3.5 w-3.5" />
                Días por actividad
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 overflow-y-auto px-6 pt-4 pb-2">
            {errorMsg && (
              <div className="mb-3">
                <ErrorBanner message={errorMsg} onDismiss={() => setErrorMsg("")} />
              </div>
            )}

            <TabsContent value="capacidad" className="mt-0">
              <Form {...form}>
                <form
                  id="form-capacidad-taller"
                  onSubmit={form.handleSubmit(onSaveCapacidad)}
                  noValidate
                  className="space-y-5"
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="capacidadPuntosSemanal"
                      render={({ field }) => (
                        <FormItem className="space-y-1.5">
                          <FormLabel>Capacidad semanal (puntos) *</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="number"
                              min={1}
                              disabled={!canEdit}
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
                      name="metaPrendasSemanal"
                      render={({ field }) => (
                        <FormItem className="space-y-1.5">
                          <FormLabel>Meta semanal de prendas *</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="number"
                              min={1}
                              disabled={!canEdit}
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
                  </div>

                  <div className="space-y-3 rounded-xl border border-[#CDC6BA]/60 bg-[#FBF3E6]/50 p-4 dark:border-[#2B3B4E]/60 dark:bg-[#162436]/40">
                    <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#7C5730] dark:text-[#EEBD8E]">
                      Puntos y minutos estimados por complejidad
                    </p>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <FormField
                        control={form.control}
                        name="puntosBasica"
                        render={({ field }) => (
                          <FormItem className="space-y-1.5">
                            <FormLabel>Puntos Básica *</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                type="number"
                                min={1}
                                disabled={!canEdit}
                                onChange={(e) =>
                                  field.onChange(
                                    e.target.value === "" ? 0 : Number(e.target.value)
                                  )
                                }
                                className="h-10 bg-white tabular-nums dark:bg-[#111C2B]"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="puntosMedia"
                        render={({ field }) => (
                          <FormItem className="space-y-1.5">
                            <FormLabel>Puntos Media *</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                type="number"
                                min={1}
                                disabled={!canEdit}
                                onChange={(e) =>
                                  field.onChange(
                                    e.target.value === "" ? 0 : Number(e.target.value)
                                  )
                                }
                                className="h-10 bg-white tabular-nums dark:bg-[#111C2B]"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="puntosAlta"
                        render={({ field }) => (
                          <FormItem className="space-y-1.5">
                            <FormLabel>Puntos Alta *</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                type="number"
                                min={1}
                                disabled={!canEdit}
                                onChange={(e) =>
                                  field.onChange(
                                    e.target.value === "" ? 0 : Number(e.target.value)
                                  )
                                }
                                className="h-10 bg-white tabular-nums dark:bg-[#111C2B]"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="minutosBasica"
                        render={({ field }) => (
                          <FormItem className="space-y-1.5">
                            <FormLabel>Minutos Básica *</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                type="number"
                                min={1}
                                disabled={!canEdit}
                                onChange={(e) =>
                                  field.onChange(
                                    e.target.value === "" ? 0 : Number(e.target.value)
                                  )
                                }
                                className="h-10 bg-white tabular-nums dark:bg-[#111C2B]"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="minutosMedia"
                        render={({ field }) => (
                          <FormItem className="space-y-1.5">
                            <FormLabel>Minutos Media *</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                type="number"
                                min={1}
                                disabled={!canEdit}
                                onChange={(e) =>
                                  field.onChange(
                                    e.target.value === "" ? 0 : Number(e.target.value)
                                  )
                                }
                                className="h-10 bg-white tabular-nums dark:bg-[#111C2B]"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="minutosAlta"
                        render={({ field }) => (
                          <FormItem className="space-y-1.5">
                            <FormLabel>Minutos Alta *</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                type="number"
                                min={1}
                                disabled={!canEdit}
                                onChange={(e) =>
                                  field.onChange(
                                    e.target.value === "" ? 0 : Number(e.target.value)
                                  )
                                }
                                className="h-10 bg-white tabular-nums dark:bg-[#111C2B]"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </form>
              </Form>
            </TabsContent>

            <TabsContent value="disponibilidad" className="mt-0 space-y-3">
              {ACTIVIDADES_ORDEN.map((act) => (
                <div
                  key={act}
                  className="space-y-2.5 rounded-xl border border-[#CDC6BA]/60 bg-[#FBF3E6]/40 p-3.5 dark:border-[#2B3B4E]/60 dark:bg-[#162436]/40"
                >
                  <p className="text-sm font-semibold text-[#1E1B14] dark:text-[#EDF2F7]">
                    {ACTIVIDAD_LABELS[act]}
                  </p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
                    {DIAS_ORDEN.map((dia) => {
                      const entry = disponibilidadesDraft.find(
                        (d) => d.actividad === act && d.diaSemana === dia.key
                      );
                      const activa = entry?.activa ?? false;
                      const mins = entry?.minutosDisponibles ?? 0;

                      return (
                        <div
                          key={dia.key}
                          className={`flex flex-col gap-1.5 rounded-lg border p-2 transition-colors ${
                            activa
                              ? "border-[#B4885D]/60 bg-white dark:border-[#EEBD8E]/40 dark:bg-[#111C2B]"
                              : "border-[#CDC6BA]/40 bg-transparent opacity-65 dark:border-[#2B3B4E]/40"
                          }`}
                        >
                          <Button
                            type="button"
                            size="sm"
                            variant={activa ? "default" : "outline"}
                            disabled={!canEdit}
                            onClick={() => toggleDia(act, dia.key)}
                            className="h-7 w-full text-xs"
                          >
                            {dia.short}
                          </Button>
                          <Input
                            type="number"
                            min={0}
                            step={15}
                            disabled={!canEdit || !activa}
                            value={mins}
                            onChange={(e) =>
                              updateMinutos(act, dia.key, e.target.value)
                            }
                            aria-label={`Minutos para ${ACTIVIDAD_LABELS[act]} el ${dia.label}`}
                            className="h-8 text-center text-xs tabular-nums"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </TabsContent>
          </div>
        </Tabs>

        <DialogFooter className="shrink-0 border-t border-[#CDC6BA]/40 px-6 pt-3 dark:border-[#2B3B4E]/40">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cerrar
          </Button>
          {canEdit &&
            (tab === "capacidad" ? (
              <Button
                type="submit"
                form="form-capacidad-taller"
                disabled={isSaving}
                className="bg-[#142334] text-white hover:bg-[#1E3148] dark:bg-[#264363] dark:hover:bg-[#273A54]"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  "Guardar capacidad"
                )}
              </Button>
            ) : (
              <Button
                type="button"
                disabled={isSaving}
                onClick={() => void onSaveDisponibilidades()}
                className="bg-[#142334] text-white hover:bg-[#1E3148] dark:bg-[#264363] dark:hover:bg-[#273A54]"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  "Guardar días"
                )}
              </Button>
            ))}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
