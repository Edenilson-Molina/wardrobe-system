import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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
import { addDestinatarioService } from "@/features/clientes/services/clientes.services";
import {
  DestinatarioDetalle,
  GeneroPersona,
} from "@/features/clientes/types/clientes.interface";
import { GENEROS_PERSONA, RELACIONES_DESTINATARIO } from "@/lib/utils";
import { getApiErrorMessage } from "@/utils/apiError";

const quickDestSchema = z.object({
  nombre: z.string().trim().min(1, "Ingresa el nombre del destinatario."),
  genero: z
    .string()
    .refine(
      (val) => Boolean(val === "Hombre" || val === "Mujer"),
      "Selecciona el género."
    ),
  relacion: z.string().optional(),
});

type QuickDestValues = z.infer<typeof quickDestSchema>;

interface QuickDestinatarioModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clienteId: string;
  onCreated: (destinatario: DestinatarioDetalle) => void;
}

export function QuickDestinatarioModal({
  open,
  onOpenChange,
  clienteId,
  onCreated,
}: QuickDestinatarioModalProps) {
  const [isCreating, setIsCreating] = useState(false);

  const form = useForm<QuickDestValues>({
    resolver: zodResolver(quickDestSchema),
    mode: "onTouched",
    defaultValues: { nombre: "", genero: "", relacion: "" },
  });

  useEffect(() => {
    if (open) {
      form.reset({ nombre: "", genero: "", relacion: "" });
    }
  }, [open, form]);

  const onSubmit = async (values: QuickDestValues) => {
    try {
      setIsCreating(true);
      const { data } = await addDestinatarioService(clienteId, {
        nombre: values.nombre.trim(),
        genero: (values.genero as GeneroPersona) || null,
        relacion: values.relacion?.trim() || null,
      });
      onCreated(data);
      onOpenChange(false);
    } catch (error: unknown) {
      console.error("Error creando destinatario:", error);
      form.setError("nombre", {
        message: getApiErrorMessage(
          error,
          "No fue posible registrar el destinatario."
        ),
      });
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nuevo destinatario</DialogTitle>
          <DialogDescription>
            Registra a la persona que usará la prenda sin salir de esta cotización.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            noValidate
            className="space-y-4"
          >
            <FormField
              control={form.control}
              name="nombre"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre *</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Ej. Luis Mendoza"
                      className="h-11 rounded-[10px]"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="genero"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Género *</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="h-11 rounded-[10px]">
                          <SelectValue placeholder="Selecciona género" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {GENEROS_PERSONA.map((g) => (
                          <SelectItem key={g} value={g}>
                            {g}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="relacion"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Relación (opcional)</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="h-11 rounded-[10px]">
                          <SelectValue placeholder="Selecciona una relación" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {RELACIONES_DESTINATARIO.map((rel) => (
                          <SelectItem key={rel} value={rel}>
                            {rel}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isCreating}>
                {isCreating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  "Guardar destinatario"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
