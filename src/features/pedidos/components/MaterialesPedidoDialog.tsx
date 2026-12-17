import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Loader2,
  PackagePlus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";

import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getApiErrorMessage } from "@/utils/apiError";
import {
  asignarMaterialPrendaSchema,
  registrarCompraMaterialSchema,
} from "../schemas/fase4.schema";
import {
  asignarMaterialPrendaService,
  listAsignacionesMaterialPedidoService,
  listComprasMaterialService,
  registrarCompraMaterialService,
} from "../services/pedidos.services";
import {
  AsignacionMaterialResponse,
  CompraMaterialResponse,
  PedidoPrendaResponse,
} from "../types/pedidos.interface";

interface MaterialesPedidoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pedidoId: string;
  correlativo: string;
  prendas: PedidoPrendaResponse[];
}

interface CompraItemDraft {
  key: string;
  nombreMaterial: string;
  unidad: string;
  cantidad: string;
  costoUnitarioReal: string;
}

const UNIDADES_MATERIAL = [
  { value: "yd", label: "Yardas" },
  { value: "m", label: "Metros" },
  { value: "unidad", label: "Unidad" },
  { value: "rollo", label: "Rollo" },
  { value: "docena", label: "Docena" },
];

const createEmptyItem = (): CompraItemDraft => ({
  key: crypto.randomUUID(),
  nombreMaterial: "",
  unidad: "yd",
  cantidad: "1",
  costoUnitarioReal: "0",
});

export function MaterialesPedidoDialog({
  open,
  onOpenChange,
  pedidoId,
  correlativo,
  prendas,
}: MaterialesPedidoDialogProps) {
  const [activeTab, setActiveTab] = useState("asignaciones");
  const [asignaciones, setAsignaciones] = useState<AsignacionMaterialResponse[]>(
    []
  );
  const [compras, setCompras] = useState<CompraMaterialResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Form asignar material a prenda
  const [detalleId, setDetalleId] = useState("");
  const [prendaId, setPrendaId] = useState("");
  const [cantidadAsignada, setCantidadAsignada] = useState("1");
  const [cargoCliente, setCargoCliente] = useState("0");
  const [cargoEditadoManual, setCargoEditadoManual] = useState(false);
  const [notasAsignacion, setNotasAsignacion] = useState("");
  const [asignErrors, setAsignErrors] = useState<Record<string, string>>({});
  const [isAssigning, setIsAssigning] = useState(false);

  // Form registrar compra
  const [proveedor, setProveedor] = useState("");
  const [numeroComprobante, setNumeroComprobante] = useState("");
  const [obsCompra, setObsCompra] = useState("");
  const [itemsCompra, setItemsCompra] = useState<CompraItemDraft[]>([
    createEmptyItem(),
  ]);
  const [compraErrors, setCompraErrors] = useState<Record<string, string>>({});
  const [isSavingCompra, setIsSavingCompra] = useState(false);

  const cargarDatos = useCallback(async () => {
    try {
      setIsLoading(true);
      setErrorMsg("");
      const [asigRes, compRes] = await Promise.all([
        listAsignacionesMaterialPedidoService(pedidoId),
        listComprasMaterialService(),
      ]);
      setAsignaciones(asigRes.data);
      setCompras(compRes.data);
      if (!prendaId && prendas.length > 0) {
        setPrendaId(prendas[0].id);
      }
    } catch (error) {
      setErrorMsg(
        getApiErrorMessage(
          error,
          "No fue posible cargar los materiales del pedido."
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, [pedidoId, prendas, prendaId]);

  useEffect(() => {
    if (open) {
      setSuccessMsg("");
      setErrorMsg("");
      setAsignErrors({});
      setCompraErrors({});
      void cargarDatos();
    }
  }, [open, cargarDatos]);

  const detallesDisponibles = useMemo(
    () =>
      compras.flatMap((c) =>
        c.detalles
          .filter((d) => d.cantidadDisponible > 0)
          .map((d) => ({
            ...d,
            proveedor: c.proveedor,
          }))
      ),
    [compras]
  );

  const detalleSeleccionado = detallesDisponibles.find(
    (d) => d.id === detalleId
  );

  const costoRealEstimado = useMemo(() => {
    if (!detalleSeleccionado) return 0;
    const cant = Number(cantidadAsignada);
    if (!Number.isFinite(cant) || cant <= 0) return 0;
    return cant * detalleSeleccionado.costoUnitarioReal;
  }, [detalleSeleccionado, cantidadAsignada]);

  useEffect(() => {
    if (!cargoEditadoManual) {
      setCargoCliente(costoRealEstimado.toFixed(2));
    }
  }, [costoRealEstimado, cargoEditadoManual]);

  const totalCostoRealPedido = asignaciones.reduce(
    (acc, a) => acc + a.costoRealAsignado,
    0
  );
  const totalCargoClientePedido = asignaciones.reduce(
    (acc, a) => acc + a.cargoCliente,
    0
  );

  const onAsignarSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setAsignErrors({});

    const parsed = asignarMaterialPrendaSchema.safeParse({
      compraMaterialDetalleId: detalleId,
      pedidoPrendaId: prendaId,
      cantidadAsignada: Number(cantidadAsignada),
      cargoCliente: Number(cargoCliente),
      notas: notasAsignacion.trim() || undefined,
    });

    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "general");
        if (!next[key]) next[key] = issue.message;
      }
      setAsignErrors(next);
      return;
    }

    try {
      setIsAssigning(true);
      await asignarMaterialPrendaService(pedidoId, {
        compraMaterialDetalleId: parsed.data.compraMaterialDetalleId,
        pedidoPrendaId: parsed.data.pedidoPrendaId,
        cantidadAsignada: parsed.data.cantidadAsignada,
        cargoCliente: parsed.data.cargoCliente,
        notas: parsed.data.notas ?? null,
      });
      setDetalleId("");
      setCantidadAsignada("1");
      setCargoCliente("0.00");
      setCargoEditadoManual(false);
      setNotasAsignacion("");
      setSuccessMsg("Material asignado a la prenda correctamente.");
      await cargarDatos();
    } catch (error) {
      setErrorMsg(
        getApiErrorMessage(error, "No fue posible asignar el material.")
      );
    } finally {
      setIsAssigning(false);
    }
  };

  const onCompraSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setCompraErrors({});

    const parsed = registrarCompraMaterialSchema.safeParse({
      proveedor,
      numeroComprobante: numeroComprobante.trim() || undefined,
      observaciones: obsCompra.trim() || undefined,
      detalles: itemsCompra.map((item) => ({
        nombreMaterial: item.nombreMaterial,
        unidad: item.unidad,
        cantidad: Number(item.cantidad),
        costoUnitarioReal: Number(item.costoUnitarioReal),
      })),
    });

    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".");
        if (!next[key]) next[key] = issue.message;
      }
      setCompraErrors(next);
      return;
    }

    try {
      setIsSavingCompra(true);
      const { data: creada } = await registrarCompraMaterialService({
        proveedor: parsed.data.proveedor,
        numeroComprobante: parsed.data.numeroComprobante ?? null,
        observaciones: parsed.data.observaciones ?? null,
        detalles: parsed.data.detalles,
      });
      setProveedor("");
      setNumeroComprobante("");
      setObsCompra("");
      setItemsCompra([createEmptyItem()]);
      await cargarDatos();
      if (creada.detalles.length > 0) {
        setDetalleId(creada.detalles[0].id);
      }
      setSuccessMsg("Compra registrada. Ya puedes asignar el material a una prenda.");
      setActiveTab("asignaciones");
    } catch (error) {
      setErrorMsg(
        getApiErrorMessage(error, "No fue posible registrar la compra.")
      );
    } finally {
      setIsSavingCompra(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[88vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl">
        <DialogHeader className="shrink-0 px-6 pt-6 pb-3">
          <DialogTitle className="flex items-center gap-2 font-['Crimson_Pro',serif] text-2xl">
            <ShoppingBag className="h-5 w-5 text-[#7C5730] dark:text-[#EEBD8E]" />
            Materiales y costos
          </DialogTitle>
          <DialogDescription>
            {correlativo} · Control de compras y asignación a prendas (costo real
            vs. cargo al cliente).
          </DialogDescription>
        </DialogHeader>

        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex shrink-0 justify-center px-6 pb-3">
            <TabsList className="inline-grid grid-cols-2 rounded-full p-1">
              <TabsTrigger value="asignaciones" className="rounded-full px-4">
                Asignaciones ({asignaciones.length})
              </TabsTrigger>
              <TabsTrigger value="compras" className="rounded-full px-4">
                Registrar compra
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto px-6 pt-1 pb-6">
            {errorMsg && <ErrorBanner message={errorMsg} />}

            {successMsg && (
              <div className="animate-atelier-enter flex items-center gap-2 rounded-xl border border-[#1F6E43]/40 bg-[#1F6E43]/10 px-3.5 py-2.5 text-xs font-medium text-[#1F6E43] dark:border-[#3DA86E]/40 dark:bg-[#1F6E43]/20 dark:text-[#7CE0A6]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <TabsContent value="asignaciones" className="animate-atelier-enter mt-0 space-y-4">
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#CDC6BA]/60 bg-[#FBF3E6]/70 p-3 text-sm dark:border-[#2B3B4E] dark:bg-[#162436]">
              <div>
                <p className="text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                  Costo real asignado (taller)
                </p>
                <p className="font-semibold tabular-nums text-[#1E1B14] dark:text-[#EDF2F7]">
                  ${totalCostoRealPedido.toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                  Cargo al cliente
                </p>
                <p className="font-semibold tabular-nums text-[#7C5730] dark:text-[#EEBD8E]">
                  ${totalCargoClientePedido.toFixed(2)}
                </p>
              </div>
            </div>

            {detallesDisponibles.length > 0 && prendas.length > 0 ? (
              <form
                onSubmit={onAsignarSubmit}
                className="space-y-3 rounded-xl border border-[#CDC6BA]/70 bg-white p-4 dark:border-[#2B3B4E] dark:bg-[#111C2B]"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#7C5730] dark:text-[#EEBD8E]">
                  Asignar material a prenda
                </p>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="asig-material">Material disponible *</Label>
                    <Select
                      value={detalleId}
                      onValueChange={(v) => {
                        setDetalleId(v);
                        setCargoEditadoManual(false);
                        setAsignErrors((prev) => ({
                          ...prev,
                          compraMaterialDetalleId: "",
                        }));
                      }}
                    >
                      <SelectTrigger
                        id="asig-material"
                        aria-invalid={Boolean(
                          asignErrors.compraMaterialDetalleId
                        )}
                      >
                        <SelectValue placeholder="Selecciona un material" />
                      </SelectTrigger>
                      <SelectContent>
                        {detallesDisponibles.map((d) => (
                          <SelectItem key={d.id} value={d.id}>
                            {d.nombreMaterial} ({d.cantidadDisponible} {d.unidad}{" "}
                            disp. · ${d.costoUnitarioReal.toFixed(2)}/{d.unidad})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {asignErrors.compraMaterialDetalleId && (
                      <p className="text-xs text-[#BA1A1A] dark:text-[#FFB4AB]">
                        {asignErrors.compraMaterialDetalleId}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="asig-prenda">Prenda del pedido *</Label>
                    <Select
                      value={prendaId}
                      onValueChange={(v) => {
                        setPrendaId(v);
                        setAsignErrors((prev) => ({
                          ...prev,
                          pedidoPrendaId: "",
                        }));
                      }}
                    >
                      <SelectTrigger
                        id="asig-prenda"
                        aria-invalid={Boolean(asignErrors.pedidoPrendaId)}
                      >
                        <SelectValue placeholder="Selecciona una prenda" />
                      </SelectTrigger>
                      <SelectContent>
                        {prendas.map((p, idx) => (
                          <SelectItem key={p.id} value={p.id}>
                            #{idx + 1} · {p.nombreTipoPrendaSnapshot} (
                            {p.nombreDestinatarioSnapshot})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {asignErrors.pedidoPrendaId && (
                      <p className="text-xs text-[#BA1A1A] dark:text-[#FFB4AB]">
                        {asignErrors.pedidoPrendaId}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="asig-cant">
                      Cantidad ({detalleSeleccionado?.unidad ?? "yd"}) *
                    </Label>
                    <Input
                      id="asig-cant"
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={cantidadAsignada}
                      aria-invalid={Boolean(asignErrors.cantidadAsignada)}
                      onChange={(e) => setCantidadAsignada(e.target.value)}
                      className="h-11 rounded-[10px]"
                    />
                    {asignErrors.cantidadAsignada && (
                      <p className="text-xs text-[#BA1A1A] dark:text-[#FFB4AB]">
                        {asignErrors.cantidadAsignada}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label>Costo real estimado</Label>
                    <div className="flex h-11 items-center rounded-[10px] border border-[#CDC6BA]/60 bg-[#FBF3E6]/60 px-3 text-sm font-semibold tabular-nums dark:border-[#2B3B4E] dark:bg-[#162436]">
                      ${costoRealEstimado.toFixed(2)}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="asig-cargo">Cargo al cliente ($)</Label>
                    <Input
                      id="asig-cargo"
                      type="number"
                      step="0.01"
                      min="0"
                      value={cargoCliente}
                      aria-invalid={Boolean(asignErrors.cargoCliente)}
                      onChange={(e) => {
                        setCargoEditadoManual(true);
                        setCargoCliente(e.target.value);
                      }}
                      className="h-11 rounded-[10px]"
                    />
                    {asignErrors.cargoCliente && (
                      <p className="text-xs text-[#BA1A1A] dark:text-[#FFB4AB]">
                        {asignErrors.cargoCliente}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                  <div className="flex-1 space-y-1.5">
                    <Label htmlFor="asig-notas">Notas (opcional)</Label>
                    <Input
                      id="asig-notas"
                      value={notasAsignacion}
                      onChange={(e) => setNotasAsignacion(e.target.value)}
                      placeholder="Ej. Entretela y botones para camisa"
                      className="h-11 rounded-[10px]"
                    />
                  </div>
                  <Button type="submit" disabled={isAssigning} className="h-11 gap-1.5 rounded-[10px]">
                    {isAssigning ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Asignando...
                      </>
                    ) : (
                      <>
                        <PackagePlus className="h-4 w-4" />
                        Asignar material
                      </>
                    )}
                  </Button>
                </div>
              </form>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-[#CDC6BA] p-3 text-xs text-[#4B463E] dark:border-[#2B3B4E] dark:text-[#B4C0CE]">
                <span>
                  No hay stock de materiales disponibles para asignar. Registra
                  una compra primero.
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setActiveTab("compras")}
                >
                  Ir a registrar compra
                </Button>
              </div>
            )}

            {isLoading ? (
              <div className="flex items-center justify-center gap-2 py-6 text-sm text-[#4B463E] dark:text-[#B4C0CE]">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Cargando asignaciones...</span>
              </div>
            ) : asignaciones.length === 0 ? (
              <EmptyState
                icon={ShoppingBag}
                title="Sin materiales asignados"
                description="Asigna telas o insumos comprados por el taller para controlar el costo real de este pedido."
              />
            ) : (
              <div className="animate-atelier-stagger space-y-2">
                {asignaciones.map((asig) => (
                  <div
                    key={asig.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#CDC6BA]/60 bg-white p-3 text-sm dark:border-[#2B3B4E] dark:bg-[#111C2B]"
                  >
                    <div>
                      <p className="font-semibold text-[#1E1B14] dark:text-[#EDF2F7]">
                        {asig.nombreMaterial}{" "}
                        <span className="font-normal text-[#4B463E] dark:text-[#B4C0CE]">
                          ({asig.cantidadAsignada} {asig.unidad})
                        </span>
                      </p>
                      <p className="text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                        {asig.nombrePrendaSnapshot} ·{" "}
                        {asig.nombreDestinatarioSnapshot} · Prov:{" "}
                        {asig.proveedor}
                      </p>
                      {asig.notas && (
                        <p className="text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                          {asig.notas}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 tabular-nums">
                      <Badge variant="outline">
                        Real: ${asig.costoRealAsignado.toFixed(2)}
                      </Badge>
                      <Badge variant="secondary">
                        Cliente: ${asig.cargoCliente.toFixed(2)}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="compras" className="animate-atelier-enter mt-0">
            <form onSubmit={onCompraSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="comp-proveedor">Proveedor *</Label>
                  <Input
                    id="comp-proveedor"
                    value={proveedor}
                    aria-invalid={Boolean(compraErrors.proveedor)}
                    onChange={(e) => {
                      setProveedor(e.target.value);
                      setCompraErrors((prev) => ({ ...prev, proveedor: "" }));
                    }}
                    placeholder="Ej. Textilera San Martín"
                    className="h-11 rounded-[10px]"
                  />
                  {compraErrors.proveedor && (
                    <p className="text-xs text-[#BA1A1A] dark:text-[#FFB4AB]">
                      {compraErrors.proveedor}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="comp-comprobante">
                    Comprobante / Factura (opcional)
                  </Label>
                  <Input
                    id="comp-comprobante"
                    value={numeroComprobante}
                    onChange={(e) => setNumeroComprobante(e.target.value)}
                    placeholder="Ej. FAC-00129"
                    className="h-11 rounded-[10px]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Materiales adquiridos *</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setItemsCompra((prev) => [...prev, createEmptyItem()])
                    }
                    className="h-8 gap-1"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Agregar ítem
                  </Button>
                </div>

                <div className="animate-atelier-stagger space-y-2">
                  {itemsCompra.map((item, idx) => (
                    <div
                      key={item.key}
                      className="grid grid-cols-1 items-end gap-2 rounded-xl border border-[#CDC6BA]/60 bg-[#FBF3E6]/40 p-3 transition-all duration-200 sm:grid-cols-12 dark:border-[#2B3B4E] dark:bg-[#162436]/50"
                    >
                      <div className="flex flex-col gap-1.5 sm:col-span-4">
                        <Label className="block text-xs leading-4">Material</Label>
                        <Input
                          value={item.nombreMaterial}
                          aria-invalid={Boolean(
                            compraErrors[`detalles.${idx}.nombreMaterial`]
                          )}
                          onChange={(e) =>
                            setItemsCompra((prev) =>
                              prev.map((x) =>
                                x.key === item.key
                                  ? { ...x, nombreMaterial: e.target.value }
                                  : x
                              )
                            )
                          }
                          placeholder="Ej. Lino italiano azul"
                          className="h-11 rounded-[10px]"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5 sm:col-span-3">
                        <Label className="block text-xs leading-4">Unidad</Label>
                        <Select
                          value={item.unidad}
                          onValueChange={(v) =>
                            setItemsCompra((prev) =>
                              prev.map((x) =>
                                x.key === item.key ? { ...x, unidad: v } : x
                              )
                            )
                          }
                        >
                          <SelectTrigger className="h-11 rounded-[10px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {UNIDADES_MATERIAL.map((u) => (
                              <SelectItem key={u.value} value={u.value}>
                                {u.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex flex-col gap-1.5 sm:col-span-2">
                        <Label className="block text-xs leading-4">Cant.</Label>
                        <Input
                          type="number"
                          step="0.01"
                          min="0.01"
                          value={item.cantidad}
                          onChange={(e) =>
                            setItemsCompra((prev) =>
                              prev.map((x) =>
                                x.key === item.key
                                  ? { ...x, cantidad: e.target.value }
                                  : x
                              )
                            )
                          }
                          className="h-11 rounded-[10px]"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5 sm:col-span-2">
                        <Label className="block text-xs leading-4">Costo unit. ($)</Label>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          value={item.costoUnitarioReal}
                          onChange={(e) =>
                            setItemsCompra((prev) =>
                              prev.map((x) =>
                                x.key === item.key
                                  ? { ...x, costoUnitarioReal: e.target.value }
                                  : x
                              )
                            )
                          }
                          className="h-11 rounded-[10px]"
                        />
                      </div>

                      <div className="flex items-end justify-end sm:col-span-1">
                        {itemsCompra.length > 1 && (
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            aria-label="Eliminar ítem"
                            onClick={() =>
                              setItemsCompra((prev) =>
                                prev.filter((x) => x.key !== item.key)
                              )
                            }
                            className="h-11 w-11 text-[#BA1A1A] dark:text-[#FFB4AB]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="comp-obs">Observaciones (opcional)</Label>
                <Input
                  id="comp-obs"
                  value={obsCompra}
                  onChange={(e) => setObsCompra(e.target.value)}
                  placeholder="Notas de la compra..."
                  className="h-11 rounded-[10px]"
                />
              </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={isSavingCompra}>
                  {isSavingCompra ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Guardando compra...
                    </>
                  ) : (
                    "Registrar compra"
                  )}
                </Button>
              </div>
            </form>
          </TabsContent>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
