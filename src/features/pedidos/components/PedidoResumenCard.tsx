import { CreditCard, Loader2, PackageCheck, Play, ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { EstadoPedido } from "../types/pedidos.interface";

interface PedidoResumenCardProps {
  estado: EstadoPedido;
  totalAcordado: number;
  anticipoAcordado: number;
  totalPagado: number;
  saldoPendiente: number;
  porcentajePagado: number;
  clienteAutorizadoSinAnticipo?: boolean;
  puedeIniciarProduccion?: boolean;
  puedeEntregarse?: boolean;
  canEntregar?: boolean;
  fechaEntregaReal?: string | null;
  recibidoPorNombre?: string | null;
  isHabilitandoProduccion?: boolean;
  onOpenPagos: () => void;
  onHabilitarProduccion?: () => void;
  onOpenEntregar?: () => void;
  className?: string;
}

export function PedidoResumenCard({
  estado,
  totalAcordado,
  anticipoAcordado,
  totalPagado,
  saldoPendiente,
  porcentajePagado,
  clienteAutorizadoSinAnticipo = false,
  puedeIniciarProduccion = false,
  puedeEntregarse = false,
  canEntregar = false,
  fechaEntregaReal = null,
  recibidoPorNombre = null,
  isHabilitandoProduccion = false,
  onOpenPagos,
  onHabilitarProduccion,
  onOpenEntregar,
  className = "",
}: PedidoResumenCardProps) {
  return (
    <Card className={`animate-atelier-enter transition-all duration-200 ${className}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardDescription className="text-xs font-semibold uppercase tracking-[0.06em] text-[#7C5730] dark:text-[#EEBD8E]">
            Resumen de pago
          </CardDescription>
          {clienteAutorizadoSinAnticipo && (
            <Badge
              variant="outline"
              className="gap-1 border-[#B4885D]/50 bg-[#FFEEE0] text-[11px] text-[#472A06] dark:border-[#EEBD8E]/40 dark:bg-[#332414] dark:text-[#FFDCBD]"
            >
              <ShieldCheck className="h-3 w-3" />
              Sin anticipo
            </Badge>
          )}
        </div>
        <CardTitle className="font-['Crimson_Pro',serif] text-3xl font-semibold tabular-nums text-[#1E1B14] dark:text-[#EDF2F7]">
          ${totalAcordado.toFixed(2)}
        </CardTitle>
        <CardDescription>Total acordado</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="space-y-2 pt-1 print:hidden">
          <div className="flex items-center justify-between text-xs font-medium text-[#4B463E] dark:text-[#B4C0CE]">
            <span>Progreso de pago</span>
            <span className="font-semibold tabular-nums text-[#1E1B14] dark:text-[#EDF2F7]">
              {porcentajePagado}%
            </span>
          </div>
          <Progress value={porcentajePagado} />
        </div>

        <dl className="divide-y divide-[#CDC6BA]/50 border-t border-[#CDC6BA]/50 text-sm dark:divide-[#2B3B4E]/50 dark:border-[#2B3B4E]/50">
          {anticipoAcordado > 0 && (
            <div className="flex items-center justify-between py-2">
              <dt className="text-[#4B463E] dark:text-[#B4C0CE]">
                Anticipo acordado
              </dt>
              <dd className="font-medium tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
                ${anticipoAcordado.toFixed(2)}
              </dd>
            </div>
          )}
          <div className="flex items-center justify-between py-2">
            <dt className="text-[#4B463E] dark:text-[#B4C0CE]">Total pagado</dt>
            <dd className="font-semibold tabular-nums text-[#1F6E43] dark:text-[#7CE0A6]">
              ${totalPagado.toFixed(2)}
            </dd>
          </div>
          <div className="flex items-center justify-between py-2">
            <dt className="text-[#4B463E] dark:text-[#B4C0CE]">
              Pendiente por pagar
            </dt>
            <dd className="font-semibold tabular-nums text-[#7C5730] dark:text-[#EEBD8E]">
              ${saldoPendiente.toFixed(2)}
            </dd>
          </div>
        </dl>

        <div className="flex flex-col gap-2 pt-1 print:hidden">
          <Button
            type="button"
            variant="outline"
            onClick={onOpenPagos}
            className="w-full justify-center gap-2"
          >
            <CreditCard className="h-4 w-4" />
            {saldoPendiente > 0 ? "Registrar / ver pagos" : "Ver historial de pagos"}
          </Button>

          {estado === "Confirmado" && onHabilitarProduccion && (
            <>
              <Button
                type="button"
                disabled={!puedeIniciarProduccion || isHabilitandoProduccion}
                onClick={onHabilitarProduccion}
                className="w-full justify-center gap-2"
              >
                {isHabilitandoProduccion ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Habilitando...
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    Habilitar producción
                  </>
                )}
              </Button>
              {!puedeIniciarProduccion && (
                <p className="text-center text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                  Registra el anticipo acordado para habilitar el paso a taller.
                </p>
              )}
            </>
          )}

          {estado === "Terminado" && onOpenEntregar && (
            <>
              <Button
                type="button"
                disabled={!puedeEntregarse || !canEntregar}
                onClick={onOpenEntregar}
                className="w-full justify-center gap-2 bg-[#1F6E43] text-white hover:bg-[#185634]"
              >
                <PackageCheck className="h-4 w-4" />
                Registrar entrega
              </Button>
              {!puedeEntregarse && (
                <p className="text-center text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                  {saldoPendiente > 0
                    ? `Liquida el saldo pendiente ($${saldoPendiente.toFixed(2)}) para entregar.`
                    : "Todas las prendas deben estar terminadas para entregar."}
                </p>
              )}
            </>
          )}

          {estado === "Entregado" && (
            <div className="rounded-xl border border-[#1F6E43]/30 bg-[#1F6E43]/10 p-3 text-xs text-[#1F6E43] dark:border-[#3DA86E]/40 dark:bg-[#1F6E43]/20 dark:text-[#7CE0A6]">
              <p className="font-semibold">Pedido entregado</p>
              {fechaEntregaReal && (
                <p className="mt-0.5 tabular-nums">
                  Fecha: {new Date(fechaEntregaReal).toLocaleString()}
                </p>
              )}
              {recibidoPorNombre && (
                <p className="mt-0.5">Recibido por: {recibidoPorNombre}</p>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
