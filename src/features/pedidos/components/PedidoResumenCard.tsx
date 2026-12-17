import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface PedidoResumenCardProps {
  totalAcordado: number;
  anticipoAcordado: number;
  saldoPendiente: number;
  porcentajeAnticipo: number;
  className?: string;
}

export function PedidoResumenCard({
  totalAcordado,
  anticipoAcordado,
  saldoPendiente,
  porcentajeAnticipo,
  className = "",
}: PedidoResumenCardProps) {
  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardDescription className="text-xs font-semibold uppercase tracking-[0.06em] text-[#7C5730] dark:text-[#EEBD8E]">
          Resumen de pago
        </CardDescription>
        <CardTitle className="font-['Crimson_Pro',serif] text-3xl font-semibold tabular-nums text-[#1E1B14] dark:text-[#EDF2F7]">
          ${totalAcordado.toFixed(2)}
        </CardTitle>
        <CardDescription>Total acordado</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="space-y-2 pt-3 dark:border-[#2B3B4E]/50 print:hidden">
          <div className="flex items-center justify-between text-xs font-medium text-[#4B463E] dark:text-[#B4C0CE]">
            <span>Progreso de pago</span>
            <span className="font-semibold tabular-nums text-[#1E1B14] dark:text-[#EDF2F7]">
              {porcentajeAnticipo}%
            </span>
          </div>
          <Progress value={porcentajeAnticipo} />
        </div>

        <dl className="divide-y divide-[#CDC6BA]/50 border-t border-[#CDC6BA]/50 text-sm dark:divide-[#2B3B4E]/50 dark:border-[#2B3B4E]/50">
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-[#4B463E] dark:text-[#B4C0CE]">
              Anticipo recibido
            </dt>
            <dd className="font-semibold tabular-nums text-[#1E1B14] dark:text-[#EDF2F7]">
              ${anticipoAcordado.toFixed(2)}
            </dd>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-[#4B463E] dark:text-[#B4C0CE]">
              Pendiente por pagar
            </dt>
            <dd className="font-semibold tabular-nums text-[#7C5730] dark:text-[#EEBD8E]">
              ${saldoPendiente.toFixed(2)}
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
