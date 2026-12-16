import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ChevronRight,
  FileText,
  LayoutGrid,
  Loader2,
  Plus,
  Scissors,
  Search,
  Table2,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";

import { z } from "zod";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { getApiErrorMessage } from "@/utils/apiError";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getTiposPrendaService } from "@/features/catalogo/services/catalogo.services";
import { TipoPrendaResponse } from "@/features/catalogo/types/catalogo.interface";
import {
  addDestinatarioService,
  getClienteByIdService,
  searchClientesService,
} from "@/features/clientes/services/clientes.services";
import {
  ClienteResumen,
  DestinatarioDetalle,
} from "@/features/clientes/types/clientes.interface";
import {
  createCotizacionService,
  listCotizacionesService,
} from "../services/cotizaciones.services";
import {
  ComplejidadDiseno,
  CotizacionResumenResponse,
  CrearCotizacionDetalleRequest,
  EstadoCotizacion,
  TipoAjustePrecio,
} from "../types/cotizaciones.interface";

const ESTADO_BADGE_MAP: Record<EstadoCotizacion, string> = {
  Borrador: "border-[#CDC6BA] bg-[#FBF3E6] text-[#4B463E] dark:border-[#2B3B4E] dark:bg-[#162436] dark:text-[#B4C0CE]",
  Enviada: "border-[#B4885D]/50 bg-[#FFEEE0] text-[#472A06] dark:border-[#EEBD8E]/40 dark:bg-[#332414] dark:text-[#FFDCBD]",
  Aceptada: "border-[#1F6E43]/40 bg-[#1F6E43]/10 text-[#1F6E43] dark:border-[#3DA86E]/40 dark:bg-[#1F6E43]/20 dark:text-[#7CE0A6]",
  Rechazada: "border-[#BA1A1A]/40 bg-[#FFDAD6] text-[#410002] dark:border-[#FFB4AB]/40 dark:bg-[#93000A]/50 dark:text-[#FFDAD6]",
  Vencida: "border-[#74777D]/40 bg-[#EFE7DB] text-[#4B463E] dark:border-[#2B3B4E] dark:bg-[#1E2F45] dark:text-[#B4C0CE]",
};

interface LineaDraft extends CrearCotizacionDetalleRequest {
  key: string;
}

const cotizacionSchema = z.object({
  clienteId: z.string().min(1, "Selecciona un cliente."),
  margenMaterialesPorcentaje: z
    .number()
    .min(0, "El margen no puede ser negativo.")
    .max(500, "El margen máximo es 500%."),
  detalles: z
    .array(
      z.object({
        destinatarioId: z.string().min(1, "Selecciona un destinatario."),
        tipoPrendaId: z.string().min(1, "Selecciona una prenda."),
        cantidad: z.number().int().min(1, "La cantidad debe ser al menos 1."),
        costoMaterialesReal: z
          .number()
          .min(0, "El costo de materiales no puede ser negativo."),
      })
    )
    .min(1, "Agrega al menos una prenda a la cotización."),
});

const CotizacionesPage = () => {
  const navigate = useNavigate();

  const [cotizaciones, setCotizaciones] = useState<CotizacionResumenResponse[]>([]);
  const [query, setQuery] = useState("");
  const [estadoFiltro, setEstadoFiltro] = useState<EstadoCotizacion | "">("");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [clientes, setClientes] = useState<ClienteResumen[]>([]);
  const [tiposPrenda, setTiposPrenda] = useState<TipoPrendaResponse[]>([]);
  const [destinatarios, setDestinatarios] = useState<DestinatarioDetalle[]>([]);

  const [clienteId, setClienteId] = useState("");
  const [margenMateriales, setMargenMateriales] = useState("20");
  const [observaciones, setObservaciones] = useState("");
  const [lineas, setLineas] = useState<LineaDraft[]>([]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  const [showNewDestModal, setShowNewDestModal] = useState(false);
  const [activeLineKeyForDest, setActiveLineKeyForDest] = useState<string | null>(null);
  const [newDestNombre, setNewDestNombre] = useState("");
  const [newDestRelacion, setNewDestRelacion] = useState("");
  const [newDestError, setNewDestError] = useState("");
  const [isCreatingDest, setIsCreatingDest] = useState(false);

  const cargarCotizaciones = async (search?: string, estado?: EstadoCotizacion | "") => {
    try {
      setIsLoading(true);
      setErrorMessage("");
      const { data } = await listCotizacionesService({
        q: search?.trim() || undefined,
        estado: estado || undefined,
      });
      setCotizaciones(data);
    } catch (error) {
      console.error("Error cargando cotizaciones:", error);
      setErrorMessage("No fue posible consultar las cotizaciones.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void cargarCotizaciones();
  }, []);

  const abrirFormulario = async () => {
    const next = !showForm;
    setShowForm(next);
    if (next && clientes.length === 0) {
      try {
        const [clientesRes, tiposRes] = await Promise.all([
          searchClientesService(),
          getTiposPrendaService(),
        ]);
        setClientes(clientesRes.data);
        setTiposPrenda(tiposRes.data);
      } catch (error) {
        console.error("Error cargando catálogos:", error);
        setErrorMessage("No fue posible cargar clientes y prendas.");
      }
    }
  };

  const onClienteChange = async (id: string) => {
    setClienteId(id);
    setLineas([]);
    setDestinatarios([]);
    if (!id) return;

    try {
      const { data } = await getClienteByIdService(id);
      setDestinatarios(data.destinatarios);
      if (data.destinatarios.length > 0 && tiposPrenda.length > 0) {
        setLineas([
          {
            key: crypto.randomUUID(),
            destinatarioId: data.destinatarios[0].id,
            tipoPrendaId: tiposPrenda[0].id,
            cantidad: 1,
            tipoAjuste: "Ninguno",
            valorAjuste: 0,
            complejidad: "Basica",
            telaPorCliente: false,
            costoMaterialesReal: 0,
            notas: "",
          },
        ]);
      }
    } catch (error) {
      console.error("Error cargando destinatarios:", error);
      setErrorMessage("No fue posible cargar los destinatarios del cliente.");
    }
  };

  const agregarLinea = () => {
    if (destinatarios.length === 0 || tiposPrenda.length === 0) return;
    setLineas((prev) => [
      ...prev,
      {
        key: crypto.randomUUID(),
        destinatarioId: destinatarios[0].id,
        tipoPrendaId: tiposPrenda[0].id,
        cantidad: 1,
        tipoAjuste: "Ninguno",
        valorAjuste: 0,
        complejidad: "Basica",
        telaPorCliente: false,
        costoMaterialesReal: 0,
        notas: "",
      },
    ]);
  };

  const actualizarLinea = <K extends keyof LineaDraft>(
    key: string,
    field: K,
    value: LineaDraft[K]
  ) => {
    setLineas((prev) =>
      prev.map((l) => (l.key === key ? { ...l, [field]: value } : l))
    );
  };

  const eliminarLinea = (key: string) => {
    setLineas((prev) => prev.filter((l) => l.key !== key));
  };

  const abrirNuevoDestinatario = (lineKey: string | null = null) => {
    setActiveLineKeyForDest(lineKey);
    setNewDestNombre("");
    setNewDestRelacion("");
    setNewDestError("");
    setShowNewDestModal(true);
  };

  const onCreateDestinatarioSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!clienteId) return;
    if (!newDestNombre.trim()) {
      setNewDestError("El nombre del destinatario es obligatorio.");
      return;
    }

    try {
      setIsCreatingDest(true);
      setNewDestError("");
      const { data: creado } = await addDestinatarioService(clienteId, {
        nombre: newDestNombre.trim(),
        relacion: newDestRelacion.trim() || null,
      });

      setDestinatarios((prev) => [...prev, creado]);

      if (activeLineKeyForDest) {
        actualizarLinea(activeLineKeyForDest, "destinatarioId", creado.id);
      } else if (lineas.length === 0 && tiposPrenda.length > 0) {
        setLineas([
          {
            key: crypto.randomUUID(),
            destinatarioId: creado.id,
            tipoPrendaId: tiposPrenda[0].id,
            cantidad: 1,
            tipoAjuste: "Ninguno",
            valorAjuste: 0,
            complejidad: "Basica",
            telaPorCliente: false,
            costoMaterialesReal: 0,
            notas: "",
          },
        ]);
      }

      setShowNewDestModal(false);
    } catch (error) {
      console.error("Error creando destinatario:", error);
      setNewDestError(
        getApiErrorMessage(error, "No fue posible registrar el destinatario.")
      );
    } finally {
      setIsCreatingDest(false);
    }
  };

  const onCreateSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFieldErrors({});

    const parsed = cotizacionSchema.safeParse({
      clienteId,
      margenMaterialesPorcentaje: Number(margenMateriales),
      detalles: lineas.map((l) => ({
        destinatarioId: l.destinatarioId,
        tipoPrendaId: l.tipoPrendaId,
        cantidad: l.cantidad,
        costoMaterialesReal: l.costoMaterialesReal,
      })),
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const path = issue.path.join(".");
        if (!nextErrors[path]) {
          nextErrors[path] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      setErrorMessage(
        parsed.error.issues[0]?.message ||
          "Revisa los campos marcados en rojo antes de continuar."
      );
      return;
    }

    try {
      setIsSaving(true);
      setErrorMessage("");
      const { data } = await createCotizacionService({
        clienteId,
        margenMaterialesPorcentaje: Number(margenMateriales) || 0,
        observaciones: observaciones.trim() || null,
        detalles: lineas.map(({ key: _k, ...rest }) => ({
          ...rest,
          notas: rest.notas?.trim() || null,
        })),
      });
      navigate(`/cotizaciones/${data.id}`);
    } catch (error) {
      console.error("Error creando cotización:", error);
      setErrorMessage(
        getApiErrorMessage(
          error,
          "No fue posible registrar la cotización. Verifica los datos."
        )
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <section className="flex items-end justify-between gap-4 border-b border-[#CDC6BA]/60 pb-5 dark:border-[#2B3B4E]/50 md:gap-6 md:pb-6">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5">
            <Scissors
              aria-hidden="true"
              className="h-4 w-4 text-[#B4885D] dark:text-[#EEBD8E]"
            />
            <span className="text-xs font-medium uppercase tracking-[0.08em] text-[#7C5730] dark:text-[#EEBD8E]">
              Presupuestos del taller
            </span>
          </div>
          <h1 className="font-['Crimson_Pro',serif] text-[28px] font-semibold leading-tight tracking-tight text-[#1E1B14] dark:text-[#EDF2F7] lg:text-[34px]">
            Cotizaciones
          </h1>
          <p className="hidden max-w-prose text-sm text-[#4B463E] dark:text-[#B4C0CE] md:block">
            Presupuestos multiprenda con ajustes de mano de obra, materiales y conversión a pedido.
          </p>
        </div>

        <Button
          type="button"
          className="h-11 shrink-0 gap-2 px-4 md:px-6"
          onClick={abrirFormulario}
        >
          {showForm ? (
            <>
              <X className="h-4 w-4" />
              Cancelar
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              <span className="md:hidden">Nueva</span>
              <span className="hidden md:inline">Nueva cotización</span>
            </>
          )}
        </Button>
      </section>

      <ErrorBanner message={errorMessage} onDismiss={() => setErrorMessage("")} />

      {showForm && (
        <Card className="animate-atelier-enter rounded-2xl border-[#CDC6BA]/60 bg-white shadow-[0_12px_28px_-16px_rgba(20,35,52,0.10)] dark:border-[#2B3B4E]/60 dark:bg-[#111C2B]">
          <CardHeader>
            <CardTitle className="font-['Crimson_Pro',serif] text-2xl">
              Nueva cotización
            </CardTitle>
            <CardDescription>
              Selecciona el cliente, el margen sobre materiales y las prendas a cotizar.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={onCreateSubmit} className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="cot-cliente">Cliente *</Label>
                  <Select
                    value={clienteId}
                    onValueChange={(value) => {
                      setFieldErrors((prev) => ({ ...prev, clienteId: "" }));
                      void onClienteChange(value);
                    }}
                  >
                    <SelectTrigger id="cot-cliente" aria-invalid={Boolean(fieldErrors.clienteId)}>
                      <SelectValue placeholder="Selecciona un cliente..." />
                    </SelectTrigger>
                    <SelectContent>
                      {clientes.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldErrors.clienteId && (
                    <p className="text-xs font-medium text-[#BA1A1A] dark:text-[#FFB4AB]">
                      {fieldErrors.clienteId}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cot-margen">Margen materiales (%)</Label>
                  <Input
                    id="cot-margen"
                    type="number"
                    step="0.01"
                    min="0"
                    aria-invalid={Boolean(fieldErrors.margenMaterialesPorcentaje)}
                    value={margenMateriales}
                    onChange={(e) => {
                      setFieldErrors((prev) => ({
                        ...prev,
                        margenMaterialesPorcentaje: "",
                      }));
                      setMargenMateriales(e.target.value);
                    }}
                    className="h-11 rounded-[10px]"
                  />
                  {fieldErrors.margenMaterialesPorcentaje && (
                    <p className="text-xs font-medium text-[#BA1A1A] dark:text-[#FFB4AB]">
                      {fieldErrors.margenMaterialesPorcentaje}
                    </p>
                  )}
                </div>
              </div>

              {clienteId && destinatarios.length === 0 && (
                <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#B4885D]/40 bg-[#FFEEE0]/60 px-4 py-3 text-sm text-[#472A06] dark:bg-[#332414]/60 dark:text-[#FFDCBD] sm:flex-row sm:items-center">
                  <span>
                    Este cliente aún no tiene destinatarios registrados. Puedes crearlo aquí mismo sin salir de la cotización.
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => abrirNuevoDestinatario(null)}
                    className="shrink-0"
                  >
                    <UserPlus className="h-4 w-4" />
                    Agregar destinatario
                  </Button>
                </div>
              )}

              {lineas.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold uppercase tracking-[0.06em] text-[#4B463E] dark:text-[#B4C0CE]">
                      Prendas ({lineas.length})
                    </h2>
                    <Button type="button" variant="outline" size="sm" onClick={agregarLinea}>
                      <Plus className="h-4 w-4" />
                      Agregar prenda
                    </Button>
                  </div>

                  {lineas.map((linea, idx) => (
                    <div
                      key={linea.key}
                      className="grid gap-3 rounded-xl border border-[#CDC6BA]/70 bg-[#FBF3E6]/60 p-4 dark:border-[#2B3B4E] dark:bg-[#162436]/60 sm:grid-cols-6"
                    >
                      <div className="sm:col-span-2 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <Label>Destinatario #{idx + 1}</Label>
                          <button
                            type="button"
                            onClick={() => abrirNuevoDestinatario(linea.key)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#7C5730] hover:underline dark:text-[#EEBD8E]"
                          >
                            <UserPlus className="h-3.5 w-3.5" />
                            Nuevo
                          </button>
                        </div>
                        <Select
                          value={linea.destinatarioId}
                          onValueChange={(value) =>
                            actualizarLinea(linea.key, "destinatarioId", value)
                          }
                        >
                          <SelectTrigger className="h-10">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {destinatarios.map((d) => (
                              <SelectItem key={d.id} value={d.id}>
                                {d.nombre}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="sm:col-span-2 space-y-1">
                        <Label>Prenda</Label>
                        <Select
                          value={linea.tipoPrendaId}
                          onValueChange={(value) =>
                            actualizarLinea(linea.key, "tipoPrendaId", value)
                          }
                        >
                          <SelectTrigger className="h-10">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {tiposPrenda.map((t) => (
                              <SelectItem key={t.id} value={t.id}>
                                {t.nombre} · {t.genero} (${t.precioBase.toFixed(2)})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1">
                        <Label>Cantidad</Label>
                        <Input
                          type="number"
                          min={1}
                          aria-invalid={Boolean(fieldErrors[`detalles.${idx}.cantidad`])}
                          value={linea.cantidad}
                          onChange={(e) =>
                            actualizarLinea(
                              linea.key,
                              "cantidad",
                              Number(e.target.value)
                            )
                          }
                          className="h-10 rounded-[10px]"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label>Complejidad</Label>
                        <Select
                          value={linea.complejidad}
                          onValueChange={(value) =>
                            actualizarLinea(
                              linea.key,
                              "complejidad",
                              value as ComplejidadDiseno
                            )
                          }
                        >
                          <SelectTrigger className="h-10">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Basica">Básica</SelectItem>
                            <SelectItem value="Media">Media</SelectItem>
                            <SelectItem value="Alta">Alta</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1">
                        <Label>Ajuste</Label>
                        <Select
                          value={linea.tipoAjuste}
                          onValueChange={(value) =>
                            actualizarLinea(
                              linea.key,
                              "tipoAjuste",
                              value as TipoAjustePrecio
                            )
                          }
                        >
                          <SelectTrigger className="h-10">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Ninguno">Sin ajuste</SelectItem>
                            <SelectItem value="Fijo">Fijo ($)</SelectItem>
                            <SelectItem value="Porcentual">Porcentual (%)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1">
                        <Label>Valor ajuste</Label>
                        <Input
                          type="number"
                          step="0.01"
                          disabled={linea.tipoAjuste === "Ninguno"}
                          value={linea.valorAjuste}
                          onChange={(e) =>
                            actualizarLinea(
                              linea.key,
                              "valorAjuste",
                              Number(e.target.value) || 0
                            )
                          }
                          className="h-10 rounded-[10px]"
                        />
                      </div>

                      <div className="space-y-1">
                        <Label>Costo materiales ($)</Label>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          aria-invalid={Boolean(
                            fieldErrors[`detalles.${idx}.costoMaterialesReal`]
                          )}
                          value={linea.costoMaterialesReal}
                          onChange={(e) =>
                            actualizarLinea(
                              linea.key,
                              "costoMaterialesReal",
                              Number(e.target.value)
                            )
                          }
                          className="h-10 rounded-[10px]"
                        />
                      </div>

                      <div className="sm:col-span-2 flex items-end gap-2">
                        <label className="flex h-10 items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            checked={linea.telaPorCliente}
                            onChange={(e) =>
                              actualizarLinea(linea.key, "telaPorCliente", e.target.checked)
                            }
                            className="h-4 w-4 rounded"
                          />
                          Tela por cliente
                        </label>
                      </div>

                      <div className="flex items-end justify-end">
                        {lineas.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => eliminarLinea(linea.key)}
                            aria-label="Eliminar prenda"
                          >
                            <Trash2 className="h-4 w-4 text-[#BA1A1A] dark:text-[#FFB4AB]" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="cot-obs">Observaciones</Label>
                <Input
                  id="cot-obs"
                  value={observaciones}
                  onChange={(e) => setObservaciones(e.target.value)}
                  placeholder="Notas comerciales o condiciones acordadas"
                  className="h-11 rounded-[10px]"
                />
              </div>

              <div className="flex justify-end">
                <Button type="submit" className="h-11 px-6" disabled={isSaving || lineas.length === 0}>
                  {isSaving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Guardando...
                    </>
                  ) : (
                    "Crear cotización"
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {!showForm && (
        <>
          {/* Buscador, filtro de estado y selector de vista */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void cargarCotizaciones(query, estadoFiltro);
            }}
            className="flex flex-col gap-3 md:flex-row md:items-center"
          >
            <div className="relative flex flex-1 items-center">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 h-5 w-5 text-[#4B463E] dark:text-[#B4C0CE]"
              />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por correlativo (COT-...) o cliente…"
                className="h-11 rounded-[10px] pl-11"
              />
            </div>

            <Select
              value={estadoFiltro || "ALL"}
              onValueChange={(value) => {
                const val = value === "ALL" ? "" : (value as EstadoCotizacion);
                setEstadoFiltro(val);
                void cargarCotizaciones(query, val);
              }}
            >
              <SelectTrigger aria-label="Filtrar por estado" className="md:w-52">
                <SelectValue placeholder="Todos los estados" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Todos los estados</SelectItem>
                <SelectItem value="Borrador">Borrador</SelectItem>
                <SelectItem value="Enviada">Enviada</SelectItem>
                <SelectItem value="Aceptada">Aceptada</SelectItem>
                <SelectItem value="Rechazada">Rechazada</SelectItem>
                <SelectItem value="Vencida">Vencida</SelectItem>
              </SelectContent>
            </Select>

            <Button type="submit" className="h-11 px-6">
              Buscar
            </Button>

            <div className="hidden items-center gap-1 rounded-[10px] border border-[#CDC6BA]/70 bg-white p-1 dark:border-[#2B3B4E] dark:bg-[#111C2B] md:inline-flex">
              <Button
                type="button"
                variant={viewMode === "cards" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("cards")}
                aria-label="Vista en tarjetas"
              >
                <LayoutGrid className="h-4 w-4" />
                Tarjetas
              </Button>
              <Button
                type="button"
                variant={viewMode === "table" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("table")}
                aria-label="Vista en tabla"
              >
                <Table2 className="h-4 w-4" />
                Tabla
              </Button>
            </div>
          </form>

          {isLoading ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="space-y-4 rounded-2xl border border-[#CDC6BA]/60 bg-white p-5 dark:border-[#2B3B4E]/60 dark:bg-[#111C2B]"
                >
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-3 w-24" />
                      <Skeleton className="h-4 w-40" />
                    </div>
                  </div>
                  <Skeleton className="h-px w-full" />
                  <div className="flex justify-between">
                    <Skeleton className="h-5 w-24 rounded-full" />
                    <Skeleton className="h-5 w-16" />
                  </div>
                </div>
              ))}
            </div>
          ) : cotizaciones.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="Sin cotizaciones registradas"
              description="No encontramos cotizaciones que coincidan con tu búsqueda. Crea una nueva cotización para empezar."
              action={
                <Button type="button" onClick={abrirFormulario}>
                  <Plus className="h-4 w-4" />
                  Nueva cotización
                </Button>
              }
            />
          ) : viewMode === "table" ? (
            <div className="hidden overflow-hidden rounded-2xl border border-[#CDC6BA]/60 bg-white shadow-[0_12px_28px_-16px_rgba(20,35,52,0.10)] dark:border-[#2B3B4E]/60 dark:bg-[#111C2B] md:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Correlativo</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Prendas</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="w-24" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cotizaciones.map((cot) => (
                    <TableRow key={cot.id}>
                      <TableCell className="font-semibold tabular-nums text-[#7C5730] dark:text-[#EEBD8E]">
                        <Link to={`/cotizaciones/${cot.id}`} className="hover:underline">
                          {cot.correlativo}
                        </Link>
                      </TableCell>
                      <TableCell className="font-medium">{cot.clienteNombre}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={ESTADO_BADGE_MAP[cot.estado]}>
                          {cot.estado}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {cot.cantidadLineas}
                      </TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">
                        ${cot.totalCotizado.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button asChild variant="ghost" size="sm">
                          <Link to={`/cotizaciones/${cot.id}`}>Abrir</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <section className="animate-atelier-stagger grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {cotizaciones.map((cot) => (
                <Link
                  key={cot.id}
                  to={`/cotizaciones/${cot.id}`}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#CDC6BA]/60 bg-white p-5 shadow-[0_12px_28px_-16px_rgba(20,35,52,0.10)] transition-all hover:border-[#142334]/40 active:scale-[0.98] dark:border-[#2B3B4E]/60 dark:bg-[#111C2B] dark:hover:border-[#EEBD8E]/50"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F5EDE1] text-[#7C5730] dark:bg-[#162436] dark:text-[#EEBD8E]">
                        <FileText className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-[0.06em] tabular-nums text-[#7C5730] dark:text-[#EEBD8E]">
                          {cot.correlativo}
                        </p>
                        <h2 className="truncate text-base font-semibold text-[#1E1B14] dark:text-[#EDF2F7]">
                          {cot.clienteNombre}
                        </h2>
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 shrink-0 text-[#4B463E] dark:text-[#B4C0CE]" />
                  </div>

                  <div className="flex items-center justify-between border-t border-[#CDC6BA]/40 pt-3 dark:border-[#2B3B4E]/40">
                    <Badge variant="outline" className={ESTADO_BADGE_MAP[cot.estado]}>
                      {cot.estado}
                    </Badge>
                    <span className="text-base font-semibold tabular-nums text-[#1E1B14] dark:text-[#EDF2F7]">
                      ${cot.totalCotizado.toFixed(2)}
                    </span>
                  </div>
                </Link>
              ))}
            </section>
          )}
        </>
      )}

      <Dialog open={showNewDestModal} onOpenChange={setShowNewDestModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nuevo destinatario</DialogTitle>
            <DialogDescription>
              Registra a la persona que usará la prenda sin salir de esta cotización.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={onCreateDestinatarioSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="quick-dest-nombre">Nombre *</Label>
              <Input
                id="quick-dest-nombre"
                aria-invalid={Boolean(newDestError)}
                value={newDestNombre}
                onChange={(e) => {
                  setNewDestError("");
                  setNewDestNombre(e.target.value);
                }}
                placeholder="Ej. Luis Mendoza"
                className="h-11 rounded-[10px]"
              />
              {newDestError && (
                <p className="text-xs font-medium text-[#BA1A1A] dark:text-[#FFB4AB]">
                  {newDestError}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="quick-dest-relacion">Relación (opcional)</Label>
              <Input
                id="quick-dest-relacion"
                value={newDestRelacion}
                onChange={(e) => setNewDestRelacion(e.target.value)}
                placeholder="Ej. Hijo, Titular, Hermano"
                className="h-11 rounded-[10px]"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowNewDestModal(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isCreatingDest}>
                {isCreatingDest ? (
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
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CotizacionesPage;
