import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useParams } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowLeft,
  ClipboardList,
  FileText,
  Loader2,
  Pencil,
  Plus,
  ShieldCheck,
  UserPlus,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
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
import { GeneroIcon } from "@/components/shared/GeneroIcon";
import { PERMISSIONS } from "@/constants/permissions";
import { getTiposPrendaService } from "@/features/catalogo/services/catalogo.services";
import { TipoPrendaResponse } from "@/features/catalogo/types/catalogo.interface";
import { GENEROS_PERSONA, RELACIONES_DESTINATARIO } from "@/lib/utils";
import { useSessionStore } from "@/store/session.store";
import { AnticipoPermissionDialog } from "../components/AnticipoPermissionDialog";
import { DestinatarioCard } from "../components/DestinatarioCard";
import { EditarClienteDialog } from "../components/EditarClienteDialog";
import {
  addDestinatarioService,
  autorizarSinAnticipoService,
  getClienteByIdService,
} from "../services/clientes.services";
import { ClienteDetalle, GeneroPersona } from "../types/clientes.interface";

const destinatarioSchema = z.object({
  nombre: z.string().trim().min(1, "El nombre del destinatario es obligatorio."),
  genero: z
    .string()
    .refine(
      (val) => Boolean(val === "Hombre" || val === "Mujer"),
      "Selecciona el género."
    ),
  relacion: z.string().optional(),
});

type DestinatarioFormValues = z.infer<typeof destinatarioSchema>;

const ClienteDetallePage = () => {
  const { id } = useParams<{ id: string }>();
  const hasPermission = useSessionStore((state) => state.hasPermission);
  const canExemptAdvance = hasPermission(PERMISSIONS.ANTICIPOS_EXONERAR);

  const [cliente, setCliente] = useState<ClienteDetalle | null>(null);
  const [tiposPrenda, setTiposPrenda] = useState<TipoPrendaResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [showAnticipoDialog, setShowAnticipoDialog] = useState(false);
  const [isUpdatingAnticipo, setIsUpdatingAnticipo] = useState(false);
  const [showEditClienteDialog, setShowEditClienteDialog] = useState(false);

  const [isAddingDest, setIsAddingDest] = useState(false);
  const destForm = useForm<DestinatarioFormValues>({
    resolver: zodResolver(destinatarioSchema),
    mode: "onTouched",
    defaultValues: { nombre: "", genero: "", relacion: "" },
  });

  const [activeDestId, setActiveDestId] = useState<string | null>(null);

  useEffect(() => {
    const cargarDatos = async () => {
      if (!id) return;
      try {
        setIsLoading(true);
        setErrorMessage("");
        const [clienteRes, catalogoRes] = await Promise.all([
          getClienteByIdService(id),
          getTiposPrendaService(),
        ]);
        setCliente(clienteRes.data);
        setTiposPrenda(catalogoRes.data);
      } catch (error) {
        console.error("Error cargando detalle del cliente:", error);
        setErrorMessage("No fue posible cargar el detalle del cliente.");
      } finally {
        setIsLoading(false);
      }
    };

    void cargarDatos();
  }, [id]);

  const toggleSinAnticipo = async () => {
    if (!cliente) return;
    try {
      setIsUpdatingAnticipo(true);
      setErrorMessage("");
      const { data } = await autorizarSinAnticipoService(
        cliente.id,
        !cliente.autorizadoSinAnticipo
      );
      setCliente(data);
      setShowAnticipoDialog(false);
    } catch (error) {
      console.error("Error actualizando autorización:", error);
      setErrorMessage("No fue posible actualizar la autorización de anticipo.");
    } finally {
      setIsUpdatingAnticipo(false);
    }
  };

  const onAddDestinatario = async (values: DestinatarioFormValues) => {
    if (!cliente) return;

    try {
      setIsAddingDest(true);
      setErrorMessage("");
      const { data } = await addDestinatarioService(cliente.id, {
        nombre: values.nombre.trim(),
        genero: (values.genero as GeneroPersona) || null,
        relacion: values.relacion?.trim() || null,
      });
      setCliente({
        ...cliente,
        destinatarios: [...cliente.destinatarios, data],
      });
      destForm.reset({ nombre: "", genero: "", relacion: "" });
      setActiveDestId(data.id);
    } catch (error) {
      console.error("Error agregando destinatario:", error);
      setErrorMessage("No fue posible agregar el destinatario.");
    } finally {
      setIsAddingDest(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 p-6 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span>Cargando detalle del cliente...</span>
      </div>
    );
  }

  if (!cliente) {
    return (
      <div className="space-y-4 p-6">
        <p className="text-sm text-destructive">
          {errorMessage || "Cliente no encontrado."}
        </p>
        <Link to="/clientes" className="text-sm underline">
          Volver a clientes
        </Link>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 pb-5">
        <div className="space-y-1">
          <Link
            to="/clientes"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver a clientes
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            {cliente.genero && (
              <GeneroIcon
                genero={cliente.genero}
                className="h-6 w-6 text-[#7C5730] dark:text-[#EEBD8E]"
              />
            )}
            <h1 className="font-['Crimson_Pro',serif] text-3xl font-semibold tracking-tight text-[#254D70] dark:text-[#EDF2F7] sm:text-4xl">
              {cliente.nombre}
            </h1>
            {cliente.autorizadoSinAnticipo && (
              <Badge variant="secondary">Autorizado sin anticipo</Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            {[cliente.telefono, cliente.email].filter(Boolean).join(" · ") ||
              "Sin datos de contacto"}
          </p>
          {cliente.notas && (
            <p className="text-xs text-muted-foreground/90">{cliente.notas}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button asChild className="h-9 gap-2 bg-[#142334] text-white hover:bg-[#1E3148] dark:bg-[#264363] dark:hover:bg-[#273A54]">
            <Link to={`/cotizaciones?clienteId=${cliente.id}&nuevo=1`}>
              <FileText className="h-3.5 w-3.5" />
              Nueva cotización
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-9 gap-2">
            <Link to={`/pedidos?q=${encodeURIComponent(cliente.nombre)}`}>
              <ClipboardList className="h-3.5 w-3.5" />
              Ver pedidos
            </Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-9 gap-2"
            onClick={() => setShowEditClienteDialog(true)}
          >
            <Pencil className="h-3.5 w-3.5" />
            Editar
          </Button>
          {canExemptAdvance && (
            <Button
              type="button"
              variant={cliente.autorizadoSinAnticipo ? "outline" : "secondary"}
              className="h-9 gap-2"
              onClick={() => setShowAnticipoDialog(true)}
            >
              <ShieldCheck className="h-4 w-4" />
              {cliente.autorizadoSinAnticipo
                ? "Pedir anticipo"
                : "Permitir sin anticipo"}
            </Button>
          )}
        </div>
      </div>

      {errorMessage && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {errorMessage}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <UserPlus className="h-4 w-4 text-[#B4885D]" />
            Agregar destinatario
          </CardTitle>
          <CardDescription>
            Registra a la persona que usará la prenda (puede ser el mismo cliente
            o un familiar).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...destForm}>
            <form
              onSubmit={destForm.handleSubmit(onAddDestinatario)}
              noValidate
              className="grid gap-3 sm:grid-cols-[1.2fr_0.8fr_0.9fr_auto] sm:items-start"
            >
              <FormField
                control={destForm.control}
                name="nombre"
                render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Nombre del destinatario *"
                        className="h-11"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={destForm.control}
                name="genero"
                render={({ field }) => (
                  <FormItem className="space-y-1">
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="h-11">
                          <SelectValue placeholder="Género *" />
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
                control={destForm.control}
                name="relacion"
                render={({ field }) => (
                  <FormItem className="space-y-1">
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="h-11">
                          <SelectValue placeholder="Relación (opcional)" />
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
              <Button
                type="submit"
                className="h-11 w-full gap-2 px-4 sm:w-auto"
                disabled={isAddingDest}
              >
                <Plus className="h-4 w-4" />
                {isAddingDest ? "Agregando..." : "Agregar destinatario"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-[#254D70] dark:text-[#EDF2F7]">
          Destinatarios y medidas
        </h2>

        {cliente.destinatarios.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-sm text-muted-foreground">
              Este cliente aún no tiene destinatarios registrados.
            </CardContent>
          </Card>
        ) : (
          cliente.destinatarios.map((dest) => (
            <DestinatarioCard
              key={dest.id}
              clienteId={cliente.id}
              destinatario={dest}
              tiposPrenda={tiposPrenda}
              isActive={activeDestId === dest.id}
              onToggleActive={() =>
                setActiveDestId(activeDestId === dest.id ? null : dest.id)
              }
              onMedidaRegistrada={(destinatarioId, medida) =>
                setCliente((prev) =>
                  prev
                    ? {
                        ...prev,
                        destinatarios: prev.destinatarios.map((d) =>
                          d.id === destinatarioId
                            ? { ...d, medidas: [medida, ...d.medidas] }
                            : d
                        ),
                      }
                    : prev
                )
              }
              onError={setErrorMessage}
            />
          ))
        )}
      </div>

      <AnticipoPermissionDialog
        open={showAnticipoDialog}
        onOpenChange={setShowAnticipoDialog}
        clienteNombre={cliente.nombre}
        autorizadoSinAnticipo={cliente.autorizadoSinAnticipo}
        isUpdating={isUpdatingAnticipo}
        onConfirm={toggleSinAnticipo}
      />

      <EditarClienteDialog
        open={showEditClienteDialog}
        onOpenChange={setShowEditClienteDialog}
        cliente={cliente}
        onUpdated={setCliente}
      />
    </section>
  );
};

export default ClienteDetallePage;
