import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check, Loader2, Pencil, Ruler, Scissors, X } from "lucide-react";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { GarmentIcon } from "@/components/shared/GarmentIcon";
import { GeneroIcon } from "@/components/shared/GeneroIcon";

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
  Form,
  FormControl,
  FormField,
  FormItem,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { PERMISSIONS } from "@/constants/permissions";
import { formatMedidaLabel } from "@/lib/utils";
import { useSessionStore } from "@/store/session.store";
import {
  actualizarPrecioBaseService,
  getTiposPrendaService,
} from "../services/catalogo.services";
import { TipoPrendaResponse } from "../types/catalogo.interface";

const precioSchema = z.object({
  precioBase: z
    .string()
    .trim()
    .min(1, "Ingresa un precio.")
    .refine(
      (v) => !Number.isNaN(Number(v)) && Number(v) >= 0,
      "Ingresa un monto válido (≥ 0)."
    ),
});

type PrecioFormValues = z.infer<typeof precioSchema>;

const CatalogoPage = () => {
  const hasPermission = useSessionStore((state) => state.hasPermission);
  const canEditPrices = hasPermission(PERMISSIONS.PRECIOS_EDITAR);

  const [tipos, setTipos] = useState<TipoPrendaResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const precioForm = useForm<PrecioFormValues>({
    resolver: zodResolver(precioSchema),
    mode: "onTouched",
    defaultValues: { precioBase: "" },
  });

  const cargarCatalogo = async () => {
    try {
      setIsLoading(true);
      setErrorMessage("");
      const { data } = await getTiposPrendaService();
      setTipos(data);
    } catch (error) {
      console.error("Error cargando catálogo:", error);
      setErrorMessage("No fue posible cargar el catálogo de prendas.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void cargarCatalogo();
  }, []);

  const iniciarEdicion = (tipo: TipoPrendaResponse) => {
    setEditingId(tipo.id);
    precioForm.reset({ precioBase: tipo.precioBase.toFixed(2) });
  };

  const guardarPrecio = async (values: PrecioFormValues, id: string) => {
    try {
      setIsSaving(true);
      setErrorMessage("");
      const { data } = await actualizarPrecioBaseService(id, {
        precioBase: Number(values.precioBase),
      });
      setTipos((prev) => prev.map((t) => (t.id === id ? data : t)));
      setEditingId(null);
    } catch (error) {
      console.error("Error actualizando precio:", error);
      setErrorMessage("No fue posible actualizar el precio base.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Cabecera de página uniforme */}
      <section className="flex flex-col justify-between gap-6 pb-4 dark:border-[#2B3B4E]/50 md:flex-row md:items-end">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5">
            <Scissors
              aria-hidden="true"
              className="h-4 w-4 text-[#B4885D] dark:text-[#EEBD8E]"
            />
            <span className="text-xs font-medium uppercase tracking-[0.08em] text-[#7C5730] dark:text-[#EEBD8E]">
              Catálogo de prendas
            </span>
          </div>
          <h1 className="font-['Crimson_Pro',serif] text-[28px] font-semibold leading-tight tracking-tight text-[#254D70] dark:text-[#EDF2F7] lg:text-[34px]">
            Catálogo de prendas y medidas
          </h1>
          <p className="max-w-prose text-sm text-[#4B463E] dark:text-[#B4C0CE]">
            Tipos de prenda activos, mano de obra base y campos requeridos en
            centímetros.
          </p>
        </div>
      </section>

      <ErrorBanner message={errorMessage} onDismiss={() => setErrorMessage("")} />

      {isLoading ? (
        <div className="flex items-center gap-2 text-sm text-[#4B463E] dark:text-[#B4C0CE]">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Cargando catálogo...</span>
        </div>
      ) : (
        <section
          aria-label="Prendas activas"
          className="animate-atelier-stagger grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {tipos.map((tipo) => (
            <Card
              key={tipo.id}
              className="flex h-full flex-col overflow-hidden rounded-2xl border-[#CDC6BA]/60 shadow-[0_12px_28px_-16px_rgba(20,35,52,0.10)] dark:border-[#2B3B4E]/60 dark:bg-[#111C2B] dark:shadow-[0_12px_28px_-16px_rgba(0,0,0,0.35)]"
            >
              <CardHeader className="flex flex-row items-start gap-3 space-y-0 p-4 pb-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#F5EDE1] dark:bg-[#162436]">
                  <GarmentIcon
                    codigoOrNombre={tipo.codigo || tipo.nombre}
                    className="h-5 w-5 text-[#7C5730] dark:text-[#EEBD8E]"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <CardTitle className="truncate text-base font-semibold text-[#254D70] dark:text-[#EDF2F7]">
                    {tipo.nombre}
                  </CardTitle>
                  <CardDescription className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.05em]">
                    <GeneroIcon
                      genero={tipo.genero}
                      className="h-3.5 w-3.5 shrink-0 text-[#7C5730] dark:text-[#EEBD8E]"
                    />
                    <span className="truncate">{tipo.codigo}</span>
                  </CardDescription>
                </div>
              </CardHeader>

              <CardContent className="flex-1 space-y-2.5 p-4 pt-1">
                <div className="flex items-center justify-between gap-2 border-t border-[#CDC6BA]/40 pt-3 dark:border-[#2B3B4E]/40">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.06em] text-[#4B463E] dark:text-[#B4C0CE]">
                    <Ruler aria-hidden="true" className="h-3.5 w-3.5" />
                    Medidas ({tipo.esquemaActivo?.camposRequeridos.length ?? 0})
                  </span>
                  {tipo.esquemaActivo && (
                    <span className="text-[11px] font-medium tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
                      v{tipo.esquemaActivo.version} · {tipo.esquemaActivo.unidad}
                    </span>
                  )}
                </div>

                <ul
                  aria-label={`Medidas requeridas para ${tipo.nombre}`}
                  className="flex flex-wrap gap-1.5"
                >
                  {tipo.esquemaActivo?.camposRequeridos.map((campo) => (
                    <li
                      key={campo}
                      className="rounded-full border border-[#CDC6BA]/75 bg-[#FBF3E6] px-2.5 py-0.5 text-[11px] font-medium text-[#1E1B14] dark:border-[#2B3B4E] dark:bg-[#162436] dark:text-[#EDF2F7]"
                    >
                      {formatMedidaLabel(campo)}
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter className="mt-auto border-t border-[#CDC6BA]/50 bg-[#FBF3E6]/50 px-4 py-3 pt-3 dark:border-[#2B3B4E]/60 dark:bg-[#162436]/40">
                {editingId === tipo.id ? (
                  <Form {...precioForm}>
                    <form
                      onSubmit={precioForm.handleSubmit((values) =>
                        guardarPrecio(values, tipo.id)
                      )}
                      noValidate
                      className="w-full space-y-1.5"
                    >
                      <div className="flex w-full items-center justify-between gap-1.5">
                        <FormField
                          control={precioForm.control}
                          name="precioBase"
                          render={({ field }) => (
                            <FormItem className="flex-1 space-y-0">
                              <FormControl>
                                <Input
                                  {...field}
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  className="h-8 rounded-[10px] border-[#CDC6BA] bg-white text-right text-sm tabular-nums dark:border-[#2B3B4E] dark:bg-[#162436]"
                                  aria-label="Nuevo precio base"
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <Button
                          type="submit"
                          size="icon"
                          className="h-8 w-8 shrink-0 rounded-[10px]"
                          disabled={isSaving}
                          aria-label="Guardar precio"
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 shrink-0 rounded-[10px]"
                          onClick={() => setEditingId(null)}
                          aria-label="Cancelar edición"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                      {precioForm.formState.errors.precioBase && (
                        <p className="text-xs font-medium text-[#BA1A1A] dark:text-[#FFB4AB]">
                          {precioForm.formState.errors.precioBase.message}
                        </p>
                      )}
                    </form>
                  </Form>
                ) : (
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-[11px] font-medium uppercase tracking-[0.05em] text-[#4B463E] dark:text-[#B4C0CE]">
                      Mano de obra
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-['Crimson_Pro',serif] text-lg font-semibold tabular-nums text-[#7C5730] dark:text-[#EEBD8E]">
                        ${tipo.precioBase.toFixed(2)}
                      </span>
                      {canEditPrices && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-[10px] text-[#4B463E] hover:bg-[#EFE7DB] hover:text-[#1E1B14] dark:text-[#B4C0CE] dark:hover:bg-[#1E2F45] dark:hover:text-[#EDF2F7]"
                          onClick={() => iniciarEdicion(tipo)}
                          aria-label={`Editar ${tipo.nombre}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </CardFooter>
            </Card>
          ))}
        </section>
      )}
    </div>
  );
};

export default CatalogoPage;
