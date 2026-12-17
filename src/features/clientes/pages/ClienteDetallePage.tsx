import { FormEvent, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useParams } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowLeft,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Ruler,
  ShieldCheck,
  UserPlus,
} from "lucide-react";

import { GarmentIcon } from "@/components/shared/GarmentIcon";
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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { PERMISSIONS } from "@/constants/permissions";
import { getTiposPrendaService } from "@/features/catalogo/services/catalogo.services";
import { TipoPrendaResponse } from "@/features/catalogo/types/catalogo.interface";
import { formatMedidaLabel, RELACIONES_DESTINATARIO } from "@/lib/utils";
import { useSessionStore } from "@/store/session.store";
import { getApiErrorMessage } from "@/utils/apiError";
import {
  ClienteFormValues,
  clienteSchema,
} from "../schemas/cliente.schema";
import {
  addDestinatarioService,
  autorizarSinAnticipoService,
  getClienteByIdService,
  registrarMedidaService,
  updateClienteService,
} from "../services/clientes.services";
import { ClienteDetalle } from "../types/clientes.interface";

const destinatarioSchema = z.object({
  nombre: z.string().trim().min(1, "El nombre del destinatario es obligatorio."),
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

  // Editar información del cliente
  const [showEditClienteDialog, setShowEditClienteDialog] = useState(false);
  const [isUpdatingCliente, setIsUpdatingCliente] = useState(false);
  const [editClienteError, setEditClienteError] = useState("");
  const editClienteForm = useForm<ClienteFormValues>({
    resolver: zodResolver(clienteSchema),
    mode: "onTouched",
    defaultValues: { nombre: "", telefono: "", email: "", notas: "" },
  });

  // Nuevo destinatario
  const [isAddingDest, setIsAddingDest] = useState(false);
  const destForm = useForm<DestinatarioFormValues>({
    resolver: zodResolver(destinatarioSchema),
    mode: "onTouched",
    defaultValues: { nombre: "", relacion: "" },
  });

  // Captura de medidas para un destinatario
  const [activeDestId, setActiveDestId] = useState<string | null>(null);
  const [selectedTipoId, setSelectedTipoId] = useState("");
  const [valoresMedidas, setValoresMedidas] = useState<Record<string, string>>({});
  const [medidasErrors, setMedidasErrors] = useState<Record<string, string>>({});
  const [lugarToma, setLugarToma] = useState("Taller");
  const [notasMedida, setNotasMedida] = useState("");
  const [isSavingMedida, setIsSavingMedida] = useState(false);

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
      if (catalogoRes.data.length > 0 && !selectedTipoId) {
        setSelectedTipoId(catalogoRes.data[0].id);
      }
    } catch (error) {
      console.error("Error cargando detalle del cliente:", error);
      setErrorMessage("No fue posible cargar el detalle del cliente.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void cargarDatos();
  }, [id]);

  const tipoSeleccionado = tiposPrenda.find((t) => t.id === selectedTipoId);

  const prefillMedidas = (destId: string, tipoId: string) => {
    setMedidasErrors({});
    const dest = cliente?.destinatarios.find((d) => d.id === destId);
    const ultima = dest?.medidas
      .filter((m) => m.tipoPrendaId === tipoId)
      .sort(
        (a, b) =>
          new Date(b.fechaToma).getTime() - new Date(a.fechaToma).getTime()
      )[0];
    if (ultima) {
      const next: Record<string, string> = {};
      for (const [k, v] of Object.entries(ultima.valores)) {
        next[k] = String(v);
      }
      setValoresMedidas(next);
      setNotasMedida(ultima.notas ?? "");
    } else {
      setValoresMedidas({});
      setNotasMedida("");
    }
  };

  const openEditClienteDialog = () => {
    if (!cliente) return;
    setEditClienteError("");
    editClienteForm.reset({
      nombre: cliente.nombre,
      telefono: cliente.telefono ?? "",
      email: cliente.email ?? "",
      notas: cliente.notas ?? "",
    });
    setShowEditClienteDialog(true);
  };

  const onUpdateCliente = async (values: ClienteFormValues) => {
    if (!cliente) return;
    try {
      setIsUpdatingCliente(true);
      setEditClienteError("");
      const { data } = await updateClienteService(cliente.id, {
        nombre: values.nombre.trim(),
        telefono: values.telefono?.trim() || null,
        email: values.email?.trim() || null,
        notas: values.notas?.trim() || null,
      });
      setCliente(data);
      setShowEditClienteDialog(false);
    } catch (error) {
      console.error("Error actualizando cliente:", error);
      setEditClienteError(
        getApiErrorMessage(error, "No fue posible actualizar los datos del cliente.")
      );
    } finally {
      setIsUpdatingCliente(false);
    }
  };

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
        relacion: values.relacion?.trim() || null,
      });
      setCliente({
        ...cliente,
        destinatarios: [...cliente.destinatarios, data],
      });
      destForm.reset({ nombre: "", relacion: "" });
      setActiveDestId(data.id);
    } catch (error) {
      console.error("Error agregando destinatario:", error);
      setErrorMessage("No fue posible agregar el destinatario.");
    } finally {
      setIsAddingDest(false);
    }
  };

  const onSaveMedida = async (event: FormEvent, destinatarioId: string) => {
    event.preventDefault();
    if (!cliente || !tipoSeleccionado?.esquemaActivo) return;

    const valoresNumericos: Record<string, number> = {};
    const nextErrors: Record<string, string> = {};
    for (const campo of tipoSeleccionado.esquemaActivo.camposRequeridos) {
      const raw = (valoresMedidas[campo] ?? "").trim();
      const numero = Number(raw);
      if (!raw || Number.isNaN(numero) || numero <= 0) {
        nextErrors[campo] = "Debe ser mayor a 0.";
      } else {
        valoresNumericos[campo] = numero;
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setMedidasErrors(nextErrors);
      return;
    }
    setMedidasErrors({});

    try {
      setIsSavingMedida(true);
      setErrorMessage("");
      const { data } = await registrarMedidaService(cliente.id, destinatarioId, {
        tipoPrendaId: tipoSeleccionado.id,
        valores: valoresNumericos,
        lugarToma,
        notas: notasMedida.trim() || null,
      });

      setCliente({
        ...cliente,
        destinatarios: cliente.destinatarios.map((d) =>
          d.id === destinatarioId
            ? { ...d, medidas: [data, ...d.medidas] }
            : d
        ),
      });
      setValoresMedidas({});
      setNotasMedida("");
      setActiveDestId(null);
    } catch (error) {
      console.error("Error registrando medidas:", error);
      setErrorMessage("No fue posible registrar las medidas.");
    } finally {
      setIsSavingMedida(false);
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
          <Button
            type="button"
            variant="outline"
            className="h-9 gap-2"
            onClick={openEditClienteDialog}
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

      {/* Agregar destinatario */}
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
              className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-start"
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

      {/* Destinatarios y sus medidas */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-[#254D70] dark:text-[#EDF2F7]">Destinatarios y medidas</h2>

        {cliente.destinatarios.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-sm text-muted-foreground">
              Este cliente aún no tiene destinatarios registrados.
            </CardContent>
          </Card>
        ) : (
          cliente.destinatarios.map((dest) => (
            <Card key={dest.id} className="border-border/80">
              <CardHeader className="flex flex-row items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base">{dest.nombre}</CardTitle>
                  {dest.relacion && (
                    <CardDescription>{dest.relacion}</CardDescription>
                  )}
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-9 gap-1.5"
                  onClick={() => {
                    if (activeDestId === dest.id) {
                      setActiveDestId(null);
                      setMedidasErrors({});
                    } else {
                      setActiveDestId(dest.id);
                      if (selectedTipoId) {
                        prefillMedidas(dest.id, selectedTipoId);
                      }
                    }
                  }}
                >
                  <Ruler className="h-4 w-4" />
                  {activeDestId === dest.id ? "Cerrar" : "Tomar medidas"}
                </Button>
              </CardHeader>

              <CardContent className="space-y-4">
                <div
                  className={`grid transition-[grid-template-rows,opacity,transform] duration-300 ease-out ${
                    activeDestId === dest.id
                      ? "grid-rows-[1fr] translate-y-0 opacity-100"
                      : "pointer-events-none grid-rows-[0fr] -translate-y-2 opacity-0"
                  }`}
                  aria-hidden={activeDestId !== dest.id}
                >
                  <div className="overflow-hidden">
                    <form
                      onSubmit={(e) => onSaveMedida(e, dest.id)}
                      noValidate
                      className="space-y-4 rounded-xl border border-[#CDC6BA]/70 bg-[#FBF3E6]/45 p-4 dark:border-[#2B3B4E] dark:bg-[#162436]/50"
                    >
                      <div className="flex flex-wrap items-end justify-between gap-4">
                        <div className="flex flex-col gap-2">
                          <Label className="block text-xs uppercase tracking-[0.06em] text-[#4B463E] dark:text-[#B4C0CE]">
                            Prenda
                          </Label>
                        {tiposPrenda.length <= 4 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {tiposPrenda.map((t) => {
                              const active = t.id === selectedTipoId;
                              return (
                                <Button
                                  key={t.id}
                                  type="button"
                                  size="sm"
                                  variant={active ? "default" : "outline"}
                                  className="h-9 gap-1.5"
                                  onClick={() => {
                                    setSelectedTipoId(t.id);
                                    prefillMedidas(dest.id, t.id);
                                  }}
                                >
                                  <GarmentIcon
                                    codigoOrNombre={t.codigo || t.nombre}
                                    className="h-3.5 w-3.5"
                                  />
                                  {t.nombre}
                                </Button>
                              );
                            })}
                          </div>
                        ) : (
                          <Select
                            value={selectedTipoId}
                            onValueChange={(value) => {
                              setSelectedTipoId(value);
                              prefillMedidas(dest.id, value);
                            }}
                          >
                            <SelectTrigger id={`tipo-${dest.id}`} className="h-9 w-56">
                              <SelectValue placeholder="Selecciona una prenda" />
                            </SelectTrigger>
                            <SelectContent>
                              {tiposPrenda.map((t) => (
                                <SelectItem key={t.id} value={t.id}>
                                  {t.nombre} · {t.genero}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      </div>

                      <div className="flex flex-col gap-2">
                        <Label className="block text-xs uppercase tracking-[0.06em] text-[#4B463E] dark:text-[#B4C0CE]">
                          Lugar de toma
                        </Label>
                        <div className="inline-flex rounded-[10px] border border-[#CDC6BA] bg-white p-0.5 dark:border-[#2B3B4E] dark:bg-[#111C2B]">
                          {(["Taller", "Domicilio"] as const).map((lugar) => {
                            const active = lugarToma === lugar;
                            return (
                              <Button
                                key={lugar}
                                type="button"
                                size="sm"
                                variant={active ? "default" : "ghost"}
                                className="h-8 rounded-[8px] px-3 text-xs"
                                onClick={() => setLugarToma(lugar)}
                              >
                                {lugar}
                              </Button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {tipoSeleccionado?.esquemaActivo && (
                      <div
                        key={selectedTipoId}
                        className="space-y-2 animate-in fade-in-0 duration-200"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium uppercase tracking-[0.06em] text-[#4B463E] dark:text-[#B4C0CE]">
                            Medidas ({tipoSeleccionado.esquemaActivo.unidad})
                          </span>
                          {Object.values(valoresMedidas).some(Boolean) && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-7 px-2 text-xs text-[#7C5730] dark:text-[#EEBD8E]"
                              onClick={() => {
                                setValoresMedidas({});
                                setMedidasErrors({});
                              }}
                            >
                              Limpiar
                            </Button>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                          {tipoSeleccionado.esquemaActivo.camposRequeridos.map(
                            (campo) => (
                              <div key={campo} className="space-y-1">
                                <Label
                                  htmlFor={`medida-${dest.id}-${campo}`}
                                  className="text-xs text-[#4B463E] dark:text-[#B4C0CE]"
                                >
                                  {formatMedidaLabel(campo)}
                                </Label>
                                <div className="relative flex items-center">
                                  <Input
                                    id={`medida-${dest.id}-${campo}`}
                                    type="number"
                                    inputMode="decimal"
                                    step="0.1"
                                    min="0.1"
                                    placeholder="0"
                                    value={valoresMedidas[campo] || ""}
                                    aria-invalid={Boolean(medidasErrors[campo])}
                                    onChange={(e) => {
                                      setValoresMedidas((prev) => ({
                                        ...prev,
                                        [campo]: e.target.value,
                                      }));
                                      if (medidasErrors[campo]) {
                                        setMedidasErrors((prev) => {
                                          const next = { ...prev };
                                          delete next[campo];
                                          return next;
                                        });
                                      }
                                    }}
                                    className="h-10 pr-9 tabular-nums"
                                  />
                                  <span className="pointer-events-none absolute right-3 text-xs text-muted-foreground">
                                    {tipoSeleccionado.esquemaActivo?.unidad}
                                  </span>
                                </div>
                              </div>
                            )
                          )}
                        </div>

                        {Object.keys(medidasErrors).length > 0 && (
                          <p className="text-xs font-medium text-[#BA1A1A] dark:text-[#FFB4AB]">
                            Completa los campos marcados con valores mayores a 0.
                          </p>
                        )}
                      </div>
                    )}

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                      <div className="flex-1 space-y-1">
                        <Label
                          htmlFor={`notas-${dest.id}`}
                          className="text-xs text-[#4B463E] dark:text-[#B4C0CE]"
                        >
                          Observaciones (opcional)
                        </Label>
                        <Input
                          id={`notas-${dest.id}`}
                          value={notasMedida}
                          onChange={(e) => setNotasMedida(e.target.value)}
                          placeholder="Ej. cliente prefiere corte holgado"
                          className="h-10"
                        />
                      </div>
                      <Button
                        type="submit"
                        className="h-10 shrink-0 px-5"
                        disabled={isSavingMedida}
                      >
                        {isSavingMedida && (
                          <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                        )}
                        {isSavingMedida ? "Guardando..." : "Guardar medidas"}
                      </Button>
                    </div>
                  </form>
                  </div>
                </div>

                {dest.medidas.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    Sin medidas registradas todavía.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {Object.values(
                      [...dest.medidas]
                        .sort(
                          (a, b) =>
                            new Date(b.fechaToma).getTime() -
                            new Date(a.fechaToma).getTime()
                        )
                        .reduce<Record<string, (typeof dest.medidas)[number]>>(
                          (acc, item) => {
                            if (!acc[item.tipoPrendaId]) {
                              acc[item.tipoPrendaId] = item;
                            }
                            return acc;
                          },
                          {}
                        )
                    ).map((m) => (
                      <div
                        key={m.id}
                        className="flex flex-col rounded-xl border border-[#CDC6BA]/60 bg-[#FBF3E6]/45 p-3.5 text-xs dark:border-[#2B3B4E] dark:bg-[#162436]/50"
                      >
                        <div className="mb-2 space-y-1 border-b border-[#CDC6BA]/50 pb-2 dark:border-[#2B3B4E]/50">
                          <div className="flex items-center gap-2 font-semibold text-foreground">
                            <GarmentIcon
                              codigoOrNombre={m.tipoPrendaNombre}
                              className="h-4 w-4 shrink-0 text-[#7C5730] dark:text-[#EEBD8E]"
                            />
                            <span className="truncate">
                              {m.tipoPrendaNombre} · v{m.versionEsquema} ({m.unidad})
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                            <MapPin className="h-3 w-3 shrink-0" />
                            {m.lugarToma} ·{" "}
                            {new Date(m.fechaToma).toLocaleDateString()}
                          </span>
                        </div>
                        <dl className="flex-1 divide-y divide-dashed divide-[#CDC6BA]/55 dark:divide-[#2B3B4E]/60">
                          {Object.entries(m.valores).map(([k, v]) => (
                            <div
                              key={k}
                              className="flex items-center justify-between py-1.5"
                            >
                              <dt className="truncate text-[#4B463E] dark:text-[#B4C0CE]">
                                {formatMedidaLabel(k)}
                              </dt>
                              <dd className="ml-2 shrink-0 font-semibold tabular-nums text-[#1E1B14] dark:text-[#EDF2F7]">
                                {v} {m.unidad}
                              </dd>
                            </div>
                          ))}
                        </dl>
                        {m.notas && (
                          <p className="mt-2 border-t border-[#CDC6BA]/40 pt-2 text-muted-foreground dark:border-[#2B3B4E]/40">
                            {m.notas}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={showAnticipoDialog} onOpenChange={setShowAnticipoDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FFEEE0] text-[#7C5730] dark:bg-[#332414] dark:text-[#EEBD8E]">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <DialogTitle>
                  {cliente.autorizadoSinAnticipo
                    ? "Volver a pedir anticipo"
                    : "Permitir pedidos sin anticipo"}
                </DialogTitle>
                <DialogDescription>{cliente.nombre}</DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <p className="text-sm leading-relaxed text-[#4B463E] dark:text-[#B4C0CE]">
            {cliente.autorizadoSinAnticipo
              ? "En los próximos pedidos de este cliente se volverá a pedir anticipo para confirmar."
              : "Este cliente podrá hacer pedidos sin dejar dinero por adelantado."}
          </p>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isUpdatingAnticipo}
              onClick={() => setShowAnticipoDialog(false)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant={cliente.autorizadoSinAnticipo ? "destructive" : "default"}
              disabled={isUpdatingAnticipo}
              onClick={toggleSinAnticipo}
            >
              {isUpdatingAnticipo && (
                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
              )}
              {cliente.autorizadoSinAnticipo ? "Pedir anticipo" : "Permitir"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={showEditClienteDialog}
        onOpenChange={(open) => {
          setShowEditClienteDialog(open);
          if (!open) {
            setEditClienteError("");
            editClienteForm.clearErrors();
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

          <Form {...editClienteForm}>
            <form
              onSubmit={editClienteForm.handleSubmit(onUpdateCliente)}
              noValidate
              className="space-y-3"
            >
              {editClienteError && (
                <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                  {editClienteError}
                </p>
              )}

              <FormField
                control={editClienteForm.control}
                name="nombre"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre completo *</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Ej. Carlos Mendoza" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <FormField
                  control={editClienteForm.control}
                  name="telefono"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Teléfono / WhatsApp</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Ej. 7788-9900" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={editClienteForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Correo electrónico</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="email"
                          placeholder="correo@ejemplo.com"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={editClienteForm.control}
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
                  disabled={isUpdatingCliente}
                  onClick={() => setShowEditClienteDialog(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={isUpdatingCliente}>
                  {isUpdatingCliente && (
                    <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                  )}
                  Guardar cambios
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default ClienteDetallePage;
