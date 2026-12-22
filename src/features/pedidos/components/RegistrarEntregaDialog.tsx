import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, PackageCheck } from "lucide-react";
import { z } from "zod";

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
import { Textarea } from "@/components/ui/textarea";
import { getApiErrorMessage } from "@/utils/apiError";
import { registrarEntregaPedidoService } from "../services/pedidos.services";
import { PedidoDetalleResponse } from "../types/pedidos.interface";

const entregaSchema = z.object({
  recibidoPorNombre: z
    .string()
    .trim()
    .min(1, "Indica el nombre de quien recibe el pedido.")
    .max(150, "Máximo 150 caracteres."),
  notasEntrega: z
    .string()
    .trim()
    .max(500, "Máximo 500 caracteres.")
    .optional()
    .or(z.literal("")),
});

type EntregaFormValues = z.infer<typeof entregaSchema>;

interface RegistrarEntregaDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pedido: PedidoDetalleResponse;
  onDelivered: (updated: PedidoDetalleResponse) => void;
}

export function RegistrarEntregaDialog({
  open,
  onOpenChange,
  pedido,
  onDelivered,
}: RegistrarEntregaDialogProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const form = useForm<EntregaFormValues>({
    resolver: zodResolver(entregaSchema),
    mode: "onTouched",
    defaultValues: {
      recibidoPorNombre: pedido.clienteNombre,
      notasEntrega: "",
    },
  });

  useEffect(() => {
    if (open) {
      setErrorMsg("");
      form.reset({
        recibidoPorNombre: pedido.clienteNombre,
        notasEntrega: "",
      });
    }
  }, [open, pedido.clienteNombre, form]);

  const onSubmit = async (values: EntregaFormValues) => {
    try {
      setIsSaving(true);
      setErrorMsg("");
      const { data } = await registrarEntregaPedidoService(pedido.id, {
        recibidoPorNombre: values.recibidoPorNombre.trim(),
        notasEntrega: values.notasEntrega?.trim() || null,
      });
      onDelivered(data);
      onOpenChange(false);
    } catch (error) {
      setErrorMsg(
        getApiErrorMessage(error, "No fue posible registrar la entrega.")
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
            <PackageCheck className="h-5 w-5 text-[#1F6E43] dark:text-[#7CE0A6]" />
            Registrar entrega
          </DialogTitle>
          <DialogDescription>
            {pedido.correlativo} · {pedido.prendas.length}{" "}
            {pedido.prendas.length === 1 ? "prenda terminada" : "prendas terminadas"}{" "}
            · Saldo pagado en su totalidad.
          </DialogDescription>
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
              name="recibidoPorNombre"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>Recibido por *</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Nombre de quien retira el pedido"
                      className="h-11"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notasEntrega"
              render={({ field }) => (
                <FormItem className="space-y-1.5">
                  <FormLabel>Observaciones de entrega (opcional)</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={3}
                      placeholder="Ej. Entregado con funda protectora, cliente conforme"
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
                className="bg-[#1F6E43] text-white hover:bg-[#185634]"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Registrando...
                  </>
                ) : (
                  "Confirmar entrega"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
