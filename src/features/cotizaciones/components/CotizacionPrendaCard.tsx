import { Ruler } from "lucide-react";

import { GarmentIcon } from "@/components/shared/GarmentIcon";
import { GeneroIcon } from "@/components/shared/GeneroIcon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { parsePrendaNombre } from "@/lib/utils";
import { CotizacionDetalleItemResponse, EstadoCotizacion } from "../types/cotizaciones.interface";

const COMPLEJIDAD_LABEL: Record<string, string> = {
  Basica: "Básica",
  Media: "Media",
  Alta: "Alta",
};

interface CotizacionPrendaCardProps {
  item: CotizacionDetalleItemResponse;
  genero?: string | null;
  showMedidasStatus: boolean;
  tieneMedida: boolean;
  estadoCotizacion: EstadoCotizacion;
  onTomarMedidas: (item: CotizacionDetalleItemResponse) => void;
}

export function CotizacionPrendaCard({
  item,
  genero,
  showMedidasStatus,
  tieneMedida,
  estadoCotizacion,
  onTomarMedidas,
}: CotizacionPrendaCardProps) {
  const { nombre: nombrePrenda, genero: parsedGenero } = parsePrendaNombre(
    item.tipoPrendaNombre
  );
  const generoPrenda = genero ?? parsedGenero;

  return (
    <Card className="flex flex-col overflow-hidden">
      <CardHeader className="flex flex-row items-start justify-between gap-3 pb-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#F5EDE1] dark:bg-[#162436]">
            <GarmentIcon
              codigoOrNombre={item.tipoPrendaNombre}
              className="h-5 w-5 text-[#7C5730] dark:text-[#EEBD8E]"
            />
          </div>
          <div className="space-y-1">
            <CardTitle className="text-base">
              {item.cantidad}x {nombrePrenda}
            </CardTitle>
            <CardDescription
              className="inline-flex items-center gap-1.5 text-xs"
              title={generoPrenda ? `Prenda: ${generoPrenda}` : undefined}
            >
              <GeneroIcon
                genero={generoPrenda}
                className="h-4 w-4 text-[#7C5730] dark:text-[#EEBD8E]"
              />
              <span>Para: {item.destinatarioNombre}</span>
            </CardDescription>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <Badge variant="secondary">
            {COMPLEJIDAD_LABEL[item.complejidad] ?? item.complejidad}
          </Badge>
          {item.telaPorCliente && (
            <Badge
              variant="outline"
              className="border-[#B4885D]/50 text-[#7C5730] dark:border-[#EEBD8E]/40 dark:text-[#EEBD8E]"
            >
              Tela por cliente
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-3">
        {item.notas && (
          <p className="rounded-lg border border-[#CDC6BA]/60 bg-[#FBF3E6]/70 px-3 py-2 text-xs text-[#4B463E] dark:border-[#2B3B4E] dark:bg-[#162436] dark:text-[#B4C0CE]">
            <span className="font-semibold text-[#1E1B14] dark:text-[#EDF2F7]">
              Nota:
            </span>{" "}
            {item.notas}
          </p>
        )}

        {showMedidasStatus && (
          <div className="flex items-center justify-between gap-2 text-xs">
            <span
              className={
                tieneMedida
                  ? "font-medium text-[#1F6E43] dark:text-[#7CE0A6]"
                  : "font-medium text-[#7C5730] dark:text-[#EEBD8E]"
              }
            >
              {tieneMedida ? "Medidas listas" : "Sin medidas registradas"}
            </span>
            {estadoCotizacion === "Aceptada" && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onTomarMedidas(item)}
                className="h-7 gap-1 px-2.5 text-xs print:hidden"
              >
                <Ruler className="h-3 w-3" />
                {tieneMedida ? "Actualizar" : "Tomar medidas"}
              </Button>
            )}
          </div>
        )}
      </CardContent>

      <CardFooter className="flex flex-wrap items-center justify-between gap-2 border-t border-[#CDC6BA]/50 bg-[#FBF3E6]/50 px-6 py-3.5 pt-3.5 text-xs dark:border-[#2B3B4E]/60 dark:bg-[#162436]/40">
        <span className="text-[#4B463E] dark:text-[#B4C0CE]">
          Mano de obra: ${item.precioUnitarioManoObra.toFixed(2)} c/u ·{" "}
          {item.telaPorCliente && item.cargoMaterialesCliente === 0
            ? "Tela del cliente"
            : `Materiales: $${item.cargoMaterialesCliente.toFixed(2)}`}
        </span>
        <div className="flex items-baseline gap-2">
          <span className="text-[11px] font-medium uppercase tracking-[0.05em] text-[#4B463E] dark:text-[#B4C0CE]">
            Subtotal
          </span>
          <span className="font-['Crimson_Pro',serif] text-lg font-semibold tabular-nums text-[#7C5730] dark:text-[#EEBD8E]">
            ${item.subtotal.toFixed(2)}
          </span>
        </div>
      </CardFooter>
    </Card>
  );
}
