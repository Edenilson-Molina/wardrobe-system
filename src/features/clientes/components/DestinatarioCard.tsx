import { FormEvent, useState } from "react";
import { Loader2, MapPin, Ruler } from "lucide-react";

import { GarmentIcon } from "@/components/shared/GarmentIcon";
import { GeneroIcon } from "@/components/shared/GeneroIcon";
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
import { TipoPrendaResponse } from "@/features/catalogo/types/catalogo.interface";
import { filtrarPrendasPorGenero, formatMedidaLabel } from "@/lib/utils";
import { registrarMedidaService } from "../services/clientes.services";
import {
  DestinatarioDetalle,
  MedidaDestinatario,
} from "../types/clientes.interface";

interface DestinatarioCardProps {
  clienteId: string;
  destinatario: DestinatarioDetalle;
  tiposPrenda: TipoPrendaResponse[];
  isActive: boolean;
  onToggleActive: () => void;
  onMedidaRegistrada: (destinatarioId: string, medida: MedidaDestinatario) => void;
  onError: (message: string) => void;
}

export function DestinatarioCard({
  clienteId,
  destinatario,
  tiposPrenda,
  isActive,
  onToggleActive,
  onMedidaRegistrada,
  onError,
}: DestinatarioCardProps) {
  const prendasDisponibles = filtrarPrendasPorGenero(
    tiposPrenda,
    destinatario.genero
  );
  const [selectedTipoId, setSelectedTipoId] = useState(
    prendasDisponibles[0]?.id ?? ""
  );
  const [valoresMedidas, setValoresMedidas] = useState<Record<string, string>>(
    {}
  );
  const [medidasErrors, setMedidasErrors] = useState<Record<string, boolean>>(
    {}
  );
  const [lugarToma, setLugarToma] = useState("Taller");
  const [notasMedida, setNotasMedida] = useState("");
  const [isSavingMedida, setIsSavingMedida] = useState(false);

  const tipoSeleccionado =
    prendasDisponibles.find((t) => t.id === selectedTipoId) ??
    prendasDisponibles[0];

  const prefillMedidas = (tipoId: string) => {
    setMedidasErrors({});
    const ultima = destinatario.medidas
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

  const handleToggle = () => {
    if (!isActive && tipoSeleccionado) {
      setSelectedTipoId(tipoSeleccionado.id);
      prefillMedidas(tipoSeleccionado.id);
    } else {
      setMedidasErrors({});
    }
    onToggleActive();
  };

  const onSaveMedida = async (event: FormEvent) => {
    event.preventDefault();
    if (!tipoSeleccionado?.esquemaActivo) return;

    const valoresNumericos: Record<string, number> = {};
    const nextErrors: Record<string, boolean> = {};
    for (const campo of tipoSeleccionado.esquemaActivo.camposRequeridos) {
      const raw = (valoresMedidas[campo] ?? "").trim();
      const numero = Number(raw);
      if (!raw || Number.isNaN(numero) || numero <= 0) {
        nextErrors[campo] = true;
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
      onError("");
      const { data } = await registrarMedidaService(clienteId, destinatario.id, {
        tipoPrendaId: tipoSeleccionado.id,
        valores: valoresNumericos,
        lugarToma,
        notas: notasMedida.trim() || null,
      });

      onMedidaRegistrada(destinatario.id, data);
      setValoresMedidas({});
      setNotasMedida("");
      onToggleActive();
    } catch (error) {
      console.error("Error registrando medidas:", error);
      onError("No fue posible registrar las medidas.");
    } finally {
      setIsSavingMedida(false);
    }
  };

  const ultimasMedidasPorPrenda = Object.values(
    [...destinatario.medidas]
      .sort(
        (a, b) =>
          new Date(b.fechaToma).getTime() - new Date(a.fechaToma).getTime()
      )
      .reduce<Record<string, MedidaDestinatario>>((acc, item) => {
        if (!acc[item.tipoPrendaId]) {
          acc[item.tipoPrendaId] = item;
        }
        return acc;
      }, {})
  );

  return (
    <Card className="border-border/80">
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <div>
          <CardTitle className="flex items-center gap-1.5 text-base">
            <span>{destinatario.nombre}</span>
            {destinatario.genero && (
              <GeneroIcon
                genero={destinatario.genero}
                className="h-4 w-4 text-[#7C5730] dark:text-[#EEBD8E]"
              />
            )}
          </CardTitle>
          {destinatario.relacion && (
            <CardDescription>{destinatario.relacion}</CardDescription>
          )}
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-9 gap-1.5"
          onClick={handleToggle}
        >
          <Ruler className="h-4 w-4" />
          {isActive ? "Cerrar" : "Tomar medidas"}
        </Button>
      </CardHeader>

      <CardContent className="space-y-4">
        <div
          className={`grid transition-[grid-template-rows,opacity,transform] duration-300 ease-out ${
            isActive
              ? "grid-rows-[1fr] translate-y-0 opacity-100"
              : "pointer-events-none grid-rows-[0fr] -translate-y-2 opacity-0"
          }`}
          aria-hidden={!isActive}
        >
          <div className="overflow-hidden">
            <form
              onSubmit={onSaveMedida}
              noValidate
              className="space-y-4 rounded-xl border border-[#CDC6BA]/70 bg-[#FBF3E6]/45 p-4 dark:border-[#2B3B4E] dark:bg-[#162436]/50"
            >
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex flex-col gap-2">
                  <Label className="block text-xs uppercase tracking-[0.06em] text-[#4B463E] dark:text-[#B4C0CE]">
                    Prenda
                  </Label>
                  {prendasDisponibles.length <= 4 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {prendasDisponibles.map((t) => {
                        const active = t.id === tipoSeleccionado?.id;
                        return (
                          <Button
                            key={t.id}
                            type="button"
                            size="sm"
                            variant={active ? "default" : "outline"}
                            className="h-9 gap-1.5"
                            onClick={() => {
                              setSelectedTipoId(t.id);
                              prefillMedidas(t.id);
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
                      value={tipoSeleccionado?.id ?? ""}
                      onValueChange={(value) => {
                        setSelectedTipoId(value);
                        prefillMedidas(value);
                      }}
                    >
                      <SelectTrigger id={`tipo-${destinatario.id}`} className="h-9 w-56">
                        <SelectValue placeholder="Selecciona una prenda" />
                      </SelectTrigger>
                      <SelectContent>
                        {prendasDisponibles.map((t) => (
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
                  key={tipoSeleccionado.id}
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
                            htmlFor={`medida-${destinatario.id}-${campo}`}
                            className="text-xs text-[#4B463E] dark:text-[#B4C0CE]"
                          >
                            {formatMedidaLabel(campo)}
                          </Label>
                          <div className="relative flex items-center">
                            <Input
                              id={`medida-${destinatario.id}-${campo}`}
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
                    htmlFor={`notas-${destinatario.id}`}
                    className="text-xs text-[#4B463E] dark:text-[#B4C0CE]"
                  >
                    Observaciones (opcional)
                  </Label>
                  <Input
                    id={`notas-${destinatario.id}`}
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

        {destinatario.medidas.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            Sin medidas registradas todavía.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {ultimasMedidasPorPrenda.map((m) => (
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
                    {m.lugarToma} · {new Date(m.fechaToma).toLocaleDateString()}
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
  );
}
