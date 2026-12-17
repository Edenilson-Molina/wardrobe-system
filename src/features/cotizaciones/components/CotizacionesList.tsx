import { Link } from "react-router-dom";
import { ChevronRight, FileText, Plus } from "lucide-react";

import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  CotizacionResumenResponse,
  EstadoCotizacion,
} from "../types/cotizaciones.interface";

export const COTIZACION_ESTADO_BADGE_MAP: Record<EstadoCotizacion, string> = {
  Borrador:
    "border-[#CDC6BA] bg-[#FBF3E6] text-[#4B463E] dark:border-[#2B3B4E] dark:bg-[#162436] dark:text-[#B4C0CE]",
  Enviada:
    "border-[#B4885D]/50 bg-[#FFEEE0] text-[#472A06] dark:border-[#EEBD8E]/40 dark:bg-[#332414] dark:text-[#FFDCBD]",
  Aceptada:
    "border-[#1F6E43]/40 bg-[#1F6E43]/10 text-[#1F6E43] dark:border-[#3DA86E]/40 dark:bg-[#1F6E43]/20 dark:text-[#7CE0A6]",
  Rechazada:
    "border-[#BA1A1A]/40 bg-[#FFDAD6] text-[#410002] dark:border-[#FFB4AB]/40 dark:bg-[#93000A]/50 dark:text-[#FFDAD6]",
  Vencida:
    "border-[#74777D]/40 bg-[#EFE7DB] text-[#4B463E] dark:border-[#2B3B4E] dark:bg-[#1E2F45] dark:text-[#B4C0CE]",
};

interface CotizacionesListProps {
  cotizaciones: CotizacionResumenResponse[];
  isLoading: boolean;
  viewMode: "cards" | "table";
  onCreateNew: () => void;
}

export function CotizacionesList({
  cotizaciones,
  isLoading,
  viewMode,
  onCreateNew,
}: CotizacionesListProps) {
  if (isLoading) {
    return (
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
    );
  }

  if (cotizaciones.length === 0) {
    return (
      <EmptyState
        icon={FileText}
        title="Sin cotizaciones registradas"
        description="No encontramos cotizaciones que coincidan con tu búsqueda. Crea una nueva cotización para empezar."
        action={
          <Button type="button" onClick={onCreateNew}>
            <Plus className="h-4 w-4" />
            Nueva cotización
          </Button>
        }
      />
    );
  }

  if (viewMode === "table") {
    return (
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
                  <Badge
                    variant="outline"
                    className={COTIZACION_ESTADO_BADGE_MAP[cot.estado]}
                  >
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
    );
  }

  return (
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
                <h2 className="truncate text-base font-semibold text-[#254D70] dark:text-[#EDF2F7]">
                  {cot.clienteNombre}
                </h2>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-[#4B463E] dark:text-[#B4C0CE]" />
          </div>

          <div className="flex items-center justify-between border-t border-[#CDC6BA]/40 pt-3 dark:border-[#2B3B4E]/40">
            <Badge
              variant="outline"
              className={COTIZACION_ESTADO_BADGE_MAP[cot.estado]}
            >
              {cot.estado}
            </Badge>
            <span className="text-base font-semibold tabular-nums text-[#1E1B14] dark:text-[#EDF2F7]">
              ${cot.totalCotizado.toFixed(2)}
            </span>
          </div>
        </Link>
      ))}
    </section>
  );
}
