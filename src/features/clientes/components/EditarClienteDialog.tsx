import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil } from "lucide-react";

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
import { getApiErrorMessage } from "@/utils/apiError";
import { formatTelefonoMask, GENEROS_PERSONA } from "@/lib/utils";
import { ClienteFormValues, clienteSchema } from "../schemas/cliente.schema";
import { updateClienteService } from "../services/clientes.services";
import { ClienteDetalle, GeneroPersona } from "../types/clientes.interface";

interface EditarClienteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cliente: ClienteDetalle;
  onUpdated: (cliente: ClienteDetalle) => void;
}

export function EditarClienteDialog({
  open,
  onOpenChange,
  cliente,
  onUpdated,
}: EditarClienteDialogProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const form = useForm<ClienteFormValues>({
    resolver: zodResolver(clienteSchema),
    mode: "onTouched",
    defaultValues: {
      nombre: cliente.nombre,
      genero:
        cliente.genero === "Hombre" || cliente.genero === "Mujer"
          ? cliente.genero
          : "",
      telefono: cliente.telefono ?? "",
      email: cliente.email ?? "",
      notas: cliente.notas ?? "",
    },
  });

  useEffect(() => {
    if (open) {
      setSubmitError("");
      form.reset({
        nombre: cliente.nombre,
        genero:
          cliente.genero === "Hombre" || cliente.genero === "Mujer"
            ? cliente.genero
            : "",
        telefono: cliente.telefono ?? "",
        email: cliente.email ?? "",
        notas: cliente.notas ?? "",
      });
    }
  }, [open, cliente, form]);

  const onSubmit = async (values: ClienteFormValues) => {
    try {
      setIsUpdating(true);
      setSubmitError("");
      const { data } = await updateClienteService(cliente.id, {
        nombre: values.nombre.trim(),
        genero: (values.genero as GeneroPersona) || null,
        telefono: values.telefono?.trim() || null,
        email: values.email?.trim() || null,
        notas: values.notas?.trim() || null,
      });
      onUpdated(data);
      onOpenChange(false);
    } catch (error) {
      console.error("Error actualizando cliente:", error);
      setSubmitError(
        getApiErrorMessage(error, "No fue posible actualizar los datos del cliente.")
      );
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        onOpenChange(nextOpen);
        if (!nextOpen) {
          setSubmitError("");
          form.clearErrors();
        }
      }}
    >
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FFEEE0] text-[#7C5730] dark:bg-[#332414] dark:text-[#EEBD8E]">
              <Pencil className="h-4 w-4" />
            </div>
            <div>
              <DialogTitle>Editar cliente</DialogTitle>
              <DialogDescription>
                Actualiza los datos de contacto y notas de {cliente.nombre}.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-3">
            {submitError && (
              <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                {submitError}
              </p>
            )}

            <div className="grid gap-3 sm:grid-cols-3">
              <FormField
                control={form.control}
                name="nombre"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Nombre completo *</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Ej. Carlos Mendoza" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="genero"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Género *</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecciona" />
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
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="telefono"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Teléfono / WhatsApp</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="tel"
                        inputMode="numeric"
                        maxLength={9}
                        onChange={(e) =>
                          field.onChange(formatTelefonoMask(e.target.value))
                        }
                        placeholder="Ej. 7788-9900"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Correo electrónico</FormLabel>
                    <FormControl>
                      <Input {...field} type="email" placeholder="correo@ejemplo.com" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="notas"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notas</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={3}
                      maxLength={500}
                      placeholder="Preferencias de contacto u observaciones"
                      className="h-20 resize-none rounded-xl"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={isUpdating}
                onClick={() => onOpenChange(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isUpdating}>
                {isUpdating && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
                Guardar cambios
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
