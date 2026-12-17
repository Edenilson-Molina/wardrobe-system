import { Ruler } from "lucide-react";

import { GarmentIcon } from "@/components/shared/GarmentIcon";
import { GeneroIcon } from "@/components/shared/GeneroIcon";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatMedidaLabel, parsePrendaNombre } from "@/lib/utils";
import { PedidoPrendaResponse } from "../types/pedidos.interface";

const COMPLEJIDAD_LABEL: Record<string, string> = {
  Basica: "Básica",
  Media: "Media",
  Alta: "Alta",
};

interface PedidoPrendaCardProps {
  prenda: PedidoPrendaResponse;
  index: number;
}

export function PedidoPrendaCard({ prenda, index }: PedidoPrendaCardProps) {
  const { nombre: nombrePrenda, genero: generoPrenda } = parsePrendaNombre(
    prenda.nombreTipoPrendaSnapshot
  );

  return (
    <Card className="flex flex-col overflow-hidden">
      <CardHeader className="flex flex-row items-start justify-between gap-3 pb-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#F5EDE1] dark:bg-[#162436]">
            <GarmentIcon
              codigoOrNombre={prenda.nombreTipoPrendaSnapshot}
              className="h-5 w-5 text-[#7C5730] dark:text-[#EEBD8E]"
            />
          </div>
          <div className="space-y-1">
            <CardTitle className="text-base">
              #{index + 1} · {nombrePrenda}
            </CardTitle>
            <CardDescription
              className="inline-flex items-center gap-1.5 text-xs"
              title={generoPrenda ? `Prenda: ${generoPrenda}` : undefined}
            >
              <GeneroIcon
                genero={generoPrenda}
                className="h-4 w-4 text-[#7C5730] dark:text-[#EEBD8E]"
              />
              <span>Para: {prenda.nombreDestinatarioSnapshot}</span>
            </CardDescription>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <Badge variant="outline">{prenda.estado}</Badge>
          <Badge variant="secondary">
            {COMPLEJIDAD_LABEL[prenda.complejidad] ?? prenda.complejidad}
          </Badge>
          {prenda.telaPorCliente && (
            <Badge
              variant="outline"
              className="border-[#B4885D]/50 text-[#7C5730] dark:border-[#EEBD8E]/40 dark:text-[#EEBD8E]"
            >
              Tela por cliente
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-4">
        {prenda.notas && (
          <p className="rounded-lg border border-[#CDC6BA]/60 bg-[#FBF3E6]/70 px-3 py-2 text-xs text-[#4B463E] dark:border-[#2B3B4E] dark:bg-[#162436] dark:text-[#B4C0CE]">
            <span className="font-semibold text-[#1E1B14] dark:text-[#EDF2F7]">
              Nota de confección:
            </span>{" "}
            {prenda.notas}
          </p>
        )}

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.06em] text-[#4B463E] dark:text-[#B4C0CE]">
              <Ruler className="h-3.5 w-3.5" />
              Medidas de confección (cm)
            </p>
            <span className="text-[11px] text-[#4B463E]/80 dark:text-[#B4C0CE]/80">
              Registradas al confirmar
            </span>
          </div>

          {prenda.medidasSnapshot ? (
            <div className="rounded-xl border border-[#CDC6BA]/60 bg-[#FBF3E6]/45 px-3.5 py-1 dark:border-[#2B3B4E] dark:bg-[#162436]/50">
              <dl className="grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
                {Object.entries(prenda.medidasSnapshot).map(([k, v]) => (
                  <div
                    key={k}
                    className="flex items-center justify-between border-b border-dashed border-[#CDC6BA]/55 py-2 text-xs last:border-b-0 dark:border-[#2B3B4E]/60"
                  >
                    <dt className="truncate text-[#4B463E] dark:text-[#B4C0CE]">
                      {formatMedidaLabel(k)}
                    </dt>
                    <dd className="ml-2 shrink-0 font-semibold tabular-nums text-[#1E1B14] dark:text-[#EDF2F7]">
                      {String(v)} cm
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-[#CDC6BA]/70 px-3.5 py-3 text-xs text-[#4B463E] dark:border-[#2B3B4E] dark:text-[#B4C0CE]">
              Sin medidas registradas al confirmar el pedido.
            </p>
          )}
        </div>
      </CardContent>

      <CardFooter className="flex flex-wrap items-center justify-between gap-2 border-t border-[#CDC6BA]/50 bg-[#FBF3E6]/50 px-6 py-3.5 pt-3.5 text-xs dark:border-[#2B3B4E]/60 dark:bg-[#162436]/40">
        <span className="text-[#4B463E] dark:text-[#B4C0CE]">
          Mano de obra: ${prenda.precioManoObraAcordado.toFixed(2)} ·{" "}
          {prenda.telaPorCliente && prenda.cargoMaterialesAcordado === 0
            ? "Tela del cliente"
            : `Materiales: $${prenda.cargoMaterialesAcordado.toFixed(2)}`}
        </span>
        <div className="flex items-baseline gap-2">
          <span className="text-[11px] font-medium uppercase tracking-[0.05em] text-[#4B463E] dark:text-[#B4C0CE]">
            Total prenda
          </span>
          <span className="font-['Crimson_Pro',serif] text-lg font-semibold tabular-nums text-[#7C5730] dark:text-[#EEBD8E]">
            ${prenda.precioTotalAcordado.toFixed(2)}
          </span>
        </div>
      </CardFooter>
    </Card>
  );
}
