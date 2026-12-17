import { FormEvent, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Loader2,
  MapPin,
  Plus,
  Ruler,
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PERMISSIONS } from "@/constants/permissions";
import { getTiposPrendaService } from "@/features/catalogo/services/catalogo.services";
import { TipoPrendaResponse } from "@/features/catalogo/types/catalogo.interface";
import { useSessionStore } from "@/store/session.store";
import {
  addDestinatarioService,
  autorizarSinAnticipoService,
  getClienteByIdService,
  registrarMedidaService,
} from "../services/clientes.services";
import { ClienteDetalle } from "../types/clientes.interface";

const ClienteDetallePage = () => {
  const { id } = useParams<{ id: string }>();
  const hasPermission = useSessionStore((state) => state.hasPermission);
  const canExemptAdvance = hasPermission(PERMISSIONS.ANTICIPOS_EXONERAR);

  const [cliente, setCliente] = useState<ClienteDetalle | null>(null);
  const [tiposPrenda, setTiposPrenda] = useState<TipoPrendaResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  // Nuevo destinatario
  const [destNombre, setDestNombre] = useState("");
  const [destRelacion, setDestRelacion] = useState("");
  const [isAddingDest, setIsAddingDest] = useState(false);

  // Captura de medidas para un destinatario
  const [activeDestId, setActiveDestId] = useState<string | null>(null);
  const [selectedTipoId, setSelectedTipoId] = useState("");
  const [valoresMedidas, setValoresMedidas] = useState<Record<string, string>>({});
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

  const toggleSinAnticipo = async () => {
    if (!cliente) return;
    try {
      setErrorMessage("");
      const { data } = await autorizarSinAnticipoService(
        cliente.id,
        !cliente.autorizadoSinAnticipo
      );
      setCliente(data);
    } catch (error) {
      console.error("Error actualizando autorización:", error);
      setErrorMessage("No fue posible actualizar la autorización de anticipo.");
    }
  };

  const onAddDestinatario = async (event: FormEvent) => {
    event.preventDefault();
    if (!cliente || !destNombre.trim()) return;

    try {
      setIsAddingDest(true);
      setErrorMessage("");
      const { data } = await addDestinatarioService(cliente.id, {
        nombre: destNombre.trim(),
        relacion: destRelacion.trim() || null,
      });
      setCliente({
        ...cliente,
        destinatarios: [...cliente.destinatarios, data],
      });
      setDestNombre("");
      setDestRelacion("");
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
    for (const campo of tipoSeleccionado.esquemaActivo.camposRequeridos) {
      const numero = Number(valoresMedidas[campo]);
      if (Number.isNaN(numero) || numero <= 0) {
        setErrorMessage(
          `La medida "${campo}" debe ser un número mayor que cero.`
        );
        return;
      }
      valoresNumericos[campo] = numero;
    }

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
        </div>

        {canExemptAdvance && (
          <Button
            type="button"
            variant={cliente.autorizadoSinAnticipo ? "outline" : "secondary"}
            className="h-10 gap-2"
            onClick={toggleSinAnticipo}
          >
            <ShieldCheck className="h-4 w-4" />
            {cliente.autorizadoSinAnticipo
              ? "Revocar permiso sin anticipo"
              : "Autorizar pedidos sin anticipo"}
          </Button>
        )}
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
          <form
            onSubmit={onAddDestinatario}
            className="grid gap-3 sm:grid-cols-3"
          >
            <Input
              value={destNombre}
              onChange={(e) => setDestNombre(e.target.value)}
              placeholder="Nombre del destinatario *"
              className="h-11"
              required
            />
            <Input
              value={destRelacion}
              onChange={(e) => setDestRelacion(e.target.value)}
              placeholder="Relación (Titular, Hijo, etc.)"
              className="h-11"
            />
            <Button type="submit" className="h-11 gap-2" disabled={isAddingDest}>
              <Plus className="h-4 w-4" />
              {isAddingDest ? "Agregando..." : "Agregar destinatario"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Destinatarios y sus medidas */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Destinatarios y medidas</h2>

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
                  onClick={() =>
                    setActiveDestId(activeDestId === dest.id ? null : dest.id)
                  }
                >
                  <Ruler className="h-4 w-4" />
                  {activeDestId === dest.id ? "Cerrar" : "Tomar medidas"}
                </Button>
              </CardHeader>

              <CardContent className="space-y-4">
                {activeDestId === dest.id && (
                  <form
                    onSubmit={(e) => onSaveMedida(e, dest.id)}
                    className="space-y-4 rounded-xl border border-border bg-muted/20 p-4"
                  >
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor={`tipo-${dest.id}`}>Tipo de prenda</Label>
                        <Select
                          value={selectedTipoId}
                          onValueChange={(value) => {
                            setSelectedTipoId(value);
                            setValoresMedidas({});
                          }}
                        >
                          <SelectTrigger id={`tipo-${dest.id}`}>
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
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor={`lugar-${dest.id}`}>Lugar de toma</Label>
                        <Select value={lugarToma} onValueChange={setLugarToma}>
                          <SelectTrigger id={`lugar-${dest.id}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Taller">Taller</SelectItem>
                            <SelectItem value="Domicilio">Domicilio</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {tipoSeleccionado?.esquemaActivo && (
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {tipoSeleccionado.esquemaActivo.camposRequeridos.map(
                          (campo) => (
                            <div key={campo} className="space-y-1">
                              <Label
                                htmlFor={`medida-${dest.id}-${campo}`}
                                className="text-xs capitalize"
                              >
                                {campo.replace(/_/g, " ")} (
                                {tipoSeleccionado.esquemaActivo?.unidad})
                              </Label>
                              <Input
                                id={`medida-${dest.id}-${campo}`}
                                type="number"
                                step="0.1"
                                min="0.1"
                                value={valoresMedidas[campo] || ""}
                                onChange={(e) =>
                                  setValoresMedidas((prev) => ({
                                    ...prev,
                                    [campo]: e.target.value,
                                  }))
                                }
                                className="h-11"
                                required
                              />
                            </div>
                          )
                        )}
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <Label htmlFor={`notas-${dest.id}`}>Observaciones</Label>
                      <Input
                        id={`notas-${dest.id}`}
                        value={notasMedida}
                        onChange={(e) => setNotasMedida(e.target.value)}
                        placeholder="Ej. cliente prefiere corte holgado"
                        className="h-11"
                      />
                    </div>

                    <div className="flex justify-end">
                      <Button
                        type="submit"
                        className="h-11"
                        disabled={isSavingMedida}
                      >
                        {isSavingMedida ? "Guardando..." : "Guardar medidas"}
                      </Button>
                    </div>
                  </form>
                )}

                {dest.medidas.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    Sin medidas registradas todavía.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {dest.medidas.map((m) => (
                      <div
                        key={m.id}
                        className="rounded-lg border border-border/60 bg-background/50 p-3 text-xs"
                      >
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-foreground">
                            {m.tipoPrendaNombre} · v{m.versionEsquema} ({m.unidad})
                          </span>
                          <span className="inline-flex items-center gap-1 text-muted-foreground">
                            <MapPin className="h-3 w-3" />
                            {m.lugarToma} ·{" "}
                            {new Date(m.fechaToma).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {Object.entries(m.valores).map(([k, v]) => (
                            <Badge key={k} variant="outline" className="font-mono">
                              {k}: {v}
                            </Badge>
                          ))}
                        </div>
                        {m.notas && (
                          <p className="mt-2 text-muted-foreground">{m.notas}</p>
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
    </section>
  );
};

export default ClienteDetallePage;
