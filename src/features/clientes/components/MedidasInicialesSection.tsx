import { Loader2, Ruler } from "lucide-react";

import { GarmentIcon } from "@/components/shared/GarmentIcon";
import { Button } from "@/components/ui/button";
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

interface MedidasInicialesSectionProps {
  enabled: boolean;
  onToggle: () => void;
  isLoadingTipos: boolean;
  tiposPrenda: TipoPrendaResponse[];
  genero?: string | null;
  selectedTipoId: string;
  onSelectTipoId: (id: string) => void;
  lugarToma: "Taller" | "Domicilio";
  onChangeLugarToma: (lugar: "Taller" | "Domicilio") => void;
  valoresMedidas: Record<string, string>;
  onChangeValor: (campo: string, value: string) => void;
  onClearValores: () => void;
  medidasErrors: Record<string, boolean>;
  notasMedida: string;
  onChangeNotasMedida: (value: string) => void;
}

export function MedidasInicialesSection({
  enabled,
  onToggle,
  isLoadingTipos,
  tiposPrenda,
  genero,
  selectedTipoId,
  onSelectTipoId,
  lugarToma,
  onChangeLugarToma,
  valoresMedidas,
  onChangeValor,
  onClearValores,
  medidasErrors,
  notasMedida,
  onChangeNotasMedida,
}: MedidasInicialesSectionProps) {
  const prendasFiltradas = filtrarPrendasPorGenero(tiposPrenda, genero);
  const tipoSeleccionado =
    prendasFiltradas.find((t) => t.id === selectedTipoId) ??
    prendasFiltradas[0];

  return (
    <div className="animate-atelier-enter sm:col-span-2 space-y-3 rounded-xl border border-[#CDC6BA]/70 bg-[#FBF3E6]/60 p-4 dark:border-[#2B3B4E]/70 dark:bg-[#0B131E]/50">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Ruler
            aria-hidden="true"
            className="h-4 w-4 text-[#B4885D] dark:text-[#EEBD8E]"
          />
          <div>
            <p className="text-sm font-medium text-[#1E1B14] dark:text-[#EDF2F7]">
              Medidas iniciales del titular
            </p>
            <p className="text-xs text-[#4B463E] dark:text-[#B4C0CE]">
              Opcional: registra sus medidas de una vez al guardar el cliente.
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant={enabled ? "secondary" : "outline"}
          size="sm"
          className="h-9 gap-1.5"
          onClick={onToggle}
        >
          <Ruler className="h-3.5 w-3.5" />
          {enabled ? "Ocultar medidas" : "Tomar medidas ahora"}
        </Button>
      </div>

      {enabled && (
        <div className="animate-atelier-enter space-y-4 border-t border-[#CDC6BA]/60 pt-4 dark:border-[#2B3B4E]/60">
          {isLoadingTipos ? (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Cargando prendas del catálogo...</span>
            </div>
          ) : prendasFiltradas.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No hay prendas configuradas en el catálogo. Podrás tomar medidas
              después desde el detalle del cliente.
            </p>
          ) : (
            <>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="space-y-1.5">
                  <Label className="block text-xs uppercase tracking-[0.06em] text-[#4B463E] dark:text-[#B4C0CE]">
                    Prenda
                  </Label>
                  {prendasFiltradas.length <= 4 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {prendasFiltradas.map((t) => {
                        const active = tipoSeleccionado?.id === t.id;
                        return (
                          <Button
                            key={t.id}
                            type="button"
                            size="sm"
                            variant={active ? "default" : "outline"}
                            className="h-9 gap-1.5"
                            onClick={() => onSelectTipoId(t.id)}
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
                      onValueChange={onSelectTipoId}
                    >
                      <SelectTrigger className="h-9 w-56 bg-white dark:bg-[#162436]">
                        <SelectValue placeholder="Selecciona una prenda" />
                      </SelectTrigger>
                      <SelectContent>
                        {prendasFiltradas.map((t) => (
                          <SelectItem key={t.id} value={t.id}>
                            {t.nombre} · {t.genero}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                <div className="space-y-1.5">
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
                          onClick={() => onChangeLugarToma(lugar)}
                        >
                          {lugar}
                        </Button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {tipoSeleccionado?.esquemaActivo && (
                <div className="space-y-2">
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
                        onClick={onClearValores}
                      >
                        Limpiar
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                    {tipoSeleccionado.esquemaActivo.camposRequeridos.map(
                      (campo) => (
                        <div key={campo} className="space-y-1.5">
                          <Label
                            htmlFor={`crear-medida-${campo}`}
                            className="text-xs text-[#4B463E] dark:text-[#B4C0CE]"
                          >
                            {formatMedidaLabel(campo)}
                          </Label>
                          <div className="relative flex items-center">
                            <Input
                              id={`crear-medida-${campo}`}
                              type="number"
                              inputMode="decimal"
                              step="0.1"
                              min="0.1"
                              placeholder="0"
                              value={valoresMedidas[campo] || ""}
                              aria-invalid={Boolean(medidasErrors[campo])}
                              onChange={(e) =>
                                onChangeValor(campo, e.target.value)
                              }
                              className="h-10 bg-white pr-9 tabular-nums dark:bg-[#162436]"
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

                  <div className="space-y-1.5 pt-1">
                    <Label
                      htmlFor="crear-medida-notas"
                      className="text-xs text-[#4B463E] dark:text-[#B4C0CE]"
                    >
                      Notas de medida (opcional)
                    </Label>
                    <Input
                      id="crear-medida-notas"
                      value={notasMedida}
                      onChange={(e) => onChangeNotasMedida(e.target.value)}
                      placeholder="Ej. Hombro ligeramente caído, prefiere corte holgado"
                      className="h-10 bg-white dark:bg-[#162436]"
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
