import {
  CheckCircle2,
  Clock,
  Gauge,
  Layers,
  Lock,
  Loader2,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatMinutos } from "@/features/produccion/components/ProduccionHelpers";
import { PlanProduccionDetalleResponse } from "../types/planificacion.interface";
import { ESTADO_PLAN_BADGE } from "./PlanificacionHelpers";

interface PlanMetricasGridProps {
  plan: PlanProduccionDetalleResponse;
  canConfirmar: boolean;
  busyAction: string | null;
  onConfirmar: () => void;
  onCerrar: () => void;
}

export function PlanMetricasGrid({
  plan,
  canConfirmar,
  busyAction,
  onConfirmar,
  onCerrar,
}: PlanMetricasGridProps) {
  const { metricas } = plan;
  const puntosPct =
    plan.capacidadPuntos > 0
      ? Math.min(
          100,
          Math.round((metricas.puntosPlanificados / plan.capacidadPuntos) * 100)
        )
      : 0;
  const prendasPct =
    metricas.prendasPlanificadas > 0
      ? Math.min(
          100,
          Math.round(
            (metricas.prendasTerminadas / metricas.prendasPlanificadas) * 100
          )
        )
      : 0;
  const estadoBadge = ESTADO_PLAN_BADGE[plan.estado];

  return (
    <div className="animate-atelier-stagger grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {/* Carga en puntos */}
      <Card className="rounded-2xl border-[#CDC6BA]/60 bg-white shadow-[0_10px_24px_-16px_rgba(20,35,52,0.10)] dark:border-[#2B3B4E]/60 dark:bg-[#111C2B]">
        <CardContent className="flex flex-col gap-2.5 p-4">
          <div className="flex items-center justify-between text-xs font-medium uppercase tracking-[0.06em] text-[#7C5730] dark:text-[#EEBD8E]">
            <span>Carga semanal</span>
            <Gauge className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-2xl font-semibold tabular-nums text-[#254D70] dark:text-[#EDF2F7]">
              {metricas.puntosPlanificados} / {plan.capacidadPuntos} pts
            </span>
            <span className="text-xs tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
              {puntosPct}%
            </span>
          </div>
          <Progress value={puntosPct} className="h-2" />
          <p className="text-xs tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
            Ejecutados: {metricas.puntosEjecutados} pts
          </p>
        </CardContent>
      </Card>

      {/* Prendas */}
      <Card className="rounded-2xl border-[#CDC6BA]/60 bg-white shadow-[0_10px_24px_-16px_rgba(20,35,52,0.10)] dark:border-[#2B3B4E]/60 dark:bg-[#111C2B]">
        <CardContent className="flex flex-col gap-2.5 p-4">
          <div className="flex items-center justify-between text-xs font-medium uppercase tracking-[0.06em] text-[#7C5730] dark:text-[#EEBD8E]">
            <span>Prendas en plan</span>
            <Layers className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-2xl font-semibold tabular-nums text-[#254D70] dark:text-[#EDF2F7]">
              {metricas.prendasTerminadas} / {metricas.prendasPlanificadas}
            </span>
            <span className="text-xs tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
              Meta: {plan.metaPrendas}
            </span>
          </div>
          <Progress value={prendasPct} className="h-2" />
          <p className="text-xs tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
            En proceso: {metricas.prendasEnProceso}
          </p>
        </CardContent>
      </Card>

      {/* Minutos plan vs reales */}
      <Card className="rounded-2xl border-[#CDC6BA]/60 bg-white shadow-[0_10px_24px_-16px_rgba(20,35,52,0.10)] dark:border-[#2B3B4E]/60 dark:bg-[#111C2B]">
        <CardContent className="flex flex-col gap-2.5 p-4">
          <div className="flex items-center justify-between text-xs font-medium uppercase tracking-[0.06em] text-[#7C5730] dark:text-[#EEBD8E]">
            <span>Tiempo plan vs. real</span>
            <Clock className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-2xl font-semibold tabular-nums text-[#254D70] dark:text-[#EDF2F7]">
              {formatMinutos(metricas.minutosEfectivosReales)}
            </span>
            <span className="text-xs tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
              Est: {formatMinutos(metricas.minutosPlanificados)}
            </span>
          </div>
          <p className="text-xs text-[#4B463E] dark:text-[#B4C0CE]">
            Bloques programados: {plan.bloques.length}
          </p>
        </CardContent>
      </Card>

      {/* Estado del plan */}
      <Card className="rounded-2xl border-[#CDC6BA]/60 bg-white shadow-[0_10px_24px_-16px_rgba(20,35,52,0.10)] dark:border-[#2B3B4E]/60 dark:bg-[#111C2B]">
        <CardContent className="flex h-full flex-col justify-between gap-3 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium uppercase tracking-[0.06em] text-[#7C5730] dark:text-[#EEBD8E]">
              Estado
            </span>
            <Badge variant="outline" className={estadoBadge.className}>
              {estadoBadge.label}
            </Badge>
          </div>

          {canConfirmar && plan.estado === "Borrador" ? (
            <Button
              type="button"
              size="sm"
              disabled={busyAction === "confirmar" || plan.bloques.length === 0}
              onClick={onConfirmar}
              className="h-9 w-full gap-1.5 bg-[#142334] text-white hover:bg-[#1E3148] dark:bg-[#264363] dark:hover:bg-[#273A54]"
            >
              {busyAction === "confirmar" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              Confirmar plan
            </Button>
          ) : canConfirmar && plan.estado === "Confirmado" ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={busyAction === "cerrar"}
              onClick={onCerrar}
              className="h-9 w-full gap-1.5"
            >
              {busyAction === "cerrar" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              Cerrar semana
            </Button>
          ) : (
            <p className="text-xs text-[#4B463E] dark:text-[#B4C0CE]">
              {plan.fechaConfirmacion
                ? `Confirmado el ${new Date(
                    plan.fechaConfirmacion
                  ).toLocaleDateString()}`
                : "Solo lectura"}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
