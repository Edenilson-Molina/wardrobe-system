import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, MessageSquareText, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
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
import { Textarea } from "@/components/ui/textarea";
import { getApiErrorMessage } from "@/utils/apiError";
import { agregarObservacionPedidoService } from "../services/pedidos.services";
import { PedidoObservacionResponse } from "../types/pedidos.interface";

const observacionSchema = z.object({
  contenido: z
    .string()
    .trim()
    .min(1, "Escribe una observación antes de guardar.")
    .max(600, "La observación no puede superar 600 caracteres."),
});

type ObservacionFormValues = z.infer<typeof observacionSchema>;

interface ObservacionesPedidoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pedidoId: string;
  correlativo: string;
  clienteNombre: string;
  observacionInicial?: string | null;
  notasSeguimiento: PedidoObservacionResponse[];
  onNotaAgregada: (nota: PedidoObservacionResponse) => void;
}

export function ObservacionesPedidoDialog({
  open,
  onOpenChange,
  pedidoId,
  correlativo,
  clienteNombre,
  observacionInicial,
  notasSeguimiento,
  onNotaAgregada,
}: ObservacionesPedidoDialogProps) {
  const totalNotas = (observacionInicial ? 1 : 0) + notasSeguimiento.length;
  const [isAddingNota, setIsAddingNota] = useState(false);
  const [isSavingNota, setIsSavingNota] = useState(false);

  const notaForm = useForm<ObservacionFormValues>({
    resolver: zodResolver(observacionSchema),
    mode: "onTouched",
    defaultValues: { contenido: "" },
  });
  const contenidoNota = notaForm.watch("contenido") ?? "";

  useEffect(() => {
    if (open) {
      notaForm.clearErrors();
      setIsAddingNota(totalNotas === 0);
    }
  }, [open, totalNotas, notaForm]);

  const handleAgregarNota = async (values: ObservacionFormValues) => {
    try {
      setIsSavingNota(true);
      const { data } = await agregarObservacionPedidoService(pedidoId, {
        contenido: values.contenido.trim(),
      });
      onNotaAgregada(data);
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
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        onOpenChange(nextOpen);
        if (!nextOpen) {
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
                {correlativo} · {clienteNombre}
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
                    {isSavingNota && (
                      <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                    )}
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

              {observacionInicial && (
                <div className="space-y-1.5 rounded-xl border border-[#CDC6BA]/60 border-l-4 border-l-[#7C5730]/60 bg-[#F5EDE1]/60 p-3 dark:border-[#2B3B4E] dark:border-l-[#EEBD8E]/60 dark:bg-[#162436]/60">
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7C5730] dark:text-[#EEBD8E]">
                    Observación inicial al confirmar
                  </span>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-[#1E1B14] dark:text-[#EDF2F7]">
                    {observacionInicial}
                  </p>
                </div>
              )}

              {!observacionInicial && notasSeguimiento.length === 0 && (
                <p className="rounded-xl border border-dashed border-[#CDC6BA]/70 px-3.5 py-4 text-center text-xs text-[#4B463E] dark:border-[#2B3B4E] dark:text-[#B4C0CE]">
                  Aún no hay observaciones registradas para este pedido.
                </p>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
