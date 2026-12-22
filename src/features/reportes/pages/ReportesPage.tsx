import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BarChart3,
  CheckCircle2,
  Clock,
  DollarSign,
  PackageCheck,
  RefreshCw,
} from "lucide-react";

import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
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
import { Progress } from "@/components/ui/progress";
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
  ACTIVIDAD_LABELS,
  formatMinutos,
} from "@/features/produccion/components/ProduccionHelpers";
import { getApiErrorMessage } from "@/utils/apiError";
import { getResumenReportesService } from "../services/reportes.services";
import { ResumenReportesResponse } from "../types/reportes.interface";

const ReportesPage = () => {
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [resumen, setResumen] = useState<ResumenReportesResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const cargar = useCallback(async () => {
    try {
      setIsLoading(true);
      setErrorMsg("");
      const { data } = await getResumenReportesService({
        desde: desde || undefined,
        hasta: hasta || undefined,
      });
      setResumen(data);
    } catch (error) {
      setErrorMsg(
        getApiErrorMessage(error, "No fue posible cargar los reportes.")
      );
    } finally {
      setIsLoading(false);
    }
  }, [desde, hasta]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  return (
    <div className="animate-atelier-enter flex flex-col gap-6">
      <section className="flex flex-col justify-between gap-4 border-b border-[#CDC6BA]/60 pb-5 dark:border-[#2B3B4E]/50 lg:flex-row lg:items-end">
        <div>
          <div className="flex items-center gap-1.5">
            <BarChart3 className="h-4 w-4 text-[#B4885D] dark:text-[#EEBD8E]" />
            <span className="text-xs font-medium uppercase tracking-[0.08em] text-[#7C5730] dark:text-[#EEBD8E]">
              Indicadores del taller
            </span>
          </div>
          <h1 className="font-['Crimson_Pro',serif] text-[28px] font-semibold leading-tight tracking-tight text-[#254D70] dark:text-[#EDF2F7] lg:text-[34px]">
            Reportes operativos
          </h1>
          <p className="mt-0.5 hidden max-w-prose text-sm text-[#4B463E] dark:text-[#B4C0CE] md:block">
            Cumplimiento de entregas, tiempos invertidos por etapa e ingresos del
            taller.
          </p>
        </div>

        <div className="grid w-full grid-cols-2 items-end gap-2 sm:flex sm:w-auto sm:flex-wrap">
          <div className="space-y-1">
            <Label htmlFor="rep-desde" className="text-xs">
              Desde
            </Label>
            <Input
              id="rep-desde"
              type="date"
              value={desde}
              onChange={(e) => setDesde(e.target.value)}
              className="h-10 w-full tabular-nums sm:w-44"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="rep-hasta" className="text-xs">
              Hasta
            </Label>
            <Input
              id="rep-hasta"
              type="date"
              value={hasta}
              onChange={(e) => setHasta(e.target.value)}
              className="h-10 w-full tabular-nums sm:w-44"
            />
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => void cargar()}
            className="col-span-2 h-10 gap-2 sm:col-span-1"
          >
            <RefreshCw className="h-4 w-4" />
            Actualizar
          </Button>
        </div>
      </section>

      {errorMsg && (
        <ErrorBanner message={errorMsg} onDismiss={() => setErrorMsg("")} />
      )}

      {isLoading || !resumen ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : (
        <>
          <div className="animate-atelier-stagger grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="rounded-2xl border-[#CDC6BA]/60 bg-white dark:border-[#2B3B4E]/60 dark:bg-[#111C2B]">
              <CardContent className="flex flex-col gap-2 p-4">
                <div className="flex items-center justify-between text-xs font-medium uppercase tracking-[0.06em] text-[#7C5730] dark:text-[#EEBD8E]">
                  <span>Pedidos entregados</span>
                  <PackageCheck className="h-4 w-4" />
                </div>
                <p className="text-2xl font-semibold tabular-nums text-[#254D70] dark:text-[#EDF2F7]">
                  {resumen.pedidosEntregados} / {resumen.pedidosTotales}
                </p>
                <p className="text-xs tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
                  Listos por entregar: {resumen.pedidosTerminadosPendientesEntrega}
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-[#CDC6BA]/60 bg-white dark:border-[#2B3B4E]/60 dark:bg-[#111C2B]">
              <CardContent className="flex flex-col gap-2 p-4">
                <div className="flex items-center justify-between text-xs font-medium uppercase tracking-[0.06em] text-[#7C5730] dark:text-[#EEBD8E]">
                  <span>Cumplimiento a tiempo</span>
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <p className="text-2xl font-semibold tabular-nums text-[#1F6E43] dark:text-[#7CE0A6]">
                  {resumen.porcentajeCumplimiento}%
                </p>
                <Progress value={resumen.porcentajeCumplimiento} className="h-1.5" />
                <p className="text-xs tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
                  A tiempo: {resumen.entregasATiempo} · Con retraso:{" "}
                  {resumen.entregasConRetraso}
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-[#CDC6BA]/60 bg-white dark:border-[#2B3B4E]/60 dark:bg-[#111C2B]">
              <CardContent className="flex flex-col gap-2 p-4">
                <div className="flex items-center justify-between text-xs font-medium uppercase tracking-[0.06em] text-[#7C5730] dark:text-[#EEBD8E]">
                  <span>Ingresos cobrados</span>
                  <DollarSign className="h-4 w-4" />
                </div>
                <p className="text-2xl font-semibold tabular-nums text-[#254D70] dark:text-[#EDF2F7]">
                  ${resumen.totalCobrado.toFixed(2)}
                </p>
                <p className="text-xs tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
                  Facturado: ${resumen.totalFacturado.toFixed(2)} · Saldo: $
                  {resumen.saldoPendienteTotal.toFixed(2)}
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border-[#CDC6BA]/60 bg-white dark:border-[#2B3B4E]/60 dark:bg-[#111C2B]">
              <CardContent className="flex flex-col gap-2 p-4">
                <div className="flex items-center justify-between text-xs font-medium uppercase tracking-[0.06em] text-[#7C5730] dark:text-[#EEBD8E]">
                  <span>Tiempo productivo</span>
                  <Clock className="h-4 w-4" />
                </div>
                <p className="text-2xl font-semibold tabular-nums text-[#254D70] dark:text-[#EDF2F7]">
                  {formatMinutos(resumen.minutosTotalesInvertidos)}
                </p>
                <p className="text-xs tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
                  Prendas terminadas: {resumen.prendasTerminadas}
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Tiempos por etapa */}
            <Card className="rounded-2xl border-[#CDC6BA]/60 bg-white dark:border-[#2B3B4E]/60 dark:bg-[#111C2B] lg:col-span-5">
              <CardHeader>
                <CardTitle className="text-lg text-[#254D70] dark:text-[#EDF2F7]">
                  Tiempos por actividad
                </CardTitle>
                <CardDescription>
                  Total acumulado y promedio por tarea completada.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {resumen.tiemposPorActividad.map((item) => (
                  <div
                    key={item.actividad}
                    className="flex items-center justify-between rounded-xl border border-[#CDC6BA]/50 bg-[#FBF3E6]/40 px-3.5 py-2.5 text-sm dark:border-[#2B3B4E]/50 dark:bg-[#162436]/50"
                  >
                    <div>
                      <p className="font-medium text-[#1E1B14] dark:text-[#EDF2F7]">
                        {ACTIVIDAD_LABELS[item.actividad]}
                      </p>
                      <p className="text-xs tabular-nums text-muted-foreground">
                        {item.tareasCompletadas} tareas cerradas · Promedio{" "}
                        {formatMinutos(item.promedioMinutos)}
                      </p>
                    </div>
                    <Badge variant="outline" className="tabular-nums">
                      {formatMinutos(item.minutosTotales)}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Entregas recientes */}
            <Card className="rounded-2xl border-[#CDC6BA]/60 bg-white dark:border-[#2B3B4E]/60 dark:bg-[#111C2B] lg:col-span-7">
              <CardHeader>
                <CardTitle className="text-lg text-[#254D70] dark:text-[#EDF2F7]">
                  Entregas registradas
                </CardTitle>
                <CardDescription>
                  Historial reciente de pedidos entregados al cliente.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {resumen.entregasRecientes.length === 0 ? (
                  <EmptyState
                    icon={PackageCheck}
                    title="Aún no hay entregas registradas"
                    description="Cuando un pedido esté terminado y pagado al 100%, podrás registrar su entrega."
                  />
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Pedido</TableHead>
                          <TableHead>Recibió</TableHead>
                          <TableHead>Entrega</TableHead>
                          <TableHead>Estado</TableHead>
                          <TableHead className="text-right">Total</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {resumen.entregasRecientes.map((e) => (
                          <TableRow key={e.pedidoId}>
                            <TableCell>
                              <Link
                                to={`/pedidos/${e.pedidoId}`}
                                className="font-semibold tabular-nums text-[#7C5730] hover:underline dark:text-[#EEBD8E]"
                              >
                                {e.correlativo}
                              </Link>
                              <p className="text-xs text-muted-foreground">
                                {e.clienteNombre}
                              </p>
                            </TableCell>
                            <TableCell className="text-xs">
                              {e.recibidoPorNombre || "—"}
                            </TableCell>
                            <TableCell className="text-xs tabular-nums">
                              {new Date(e.fechaEntregaReal).toLocaleDateString()}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant="outline"
                                className={
                                  e.aTiempo
                                    ? "border-[#1F6E43]/40 bg-[#1F6E43]/15 text-[#1F6E43] dark:text-[#7CE0A6]"
                                    : "border-[#BA1A1A]/40 bg-[#FFDAD6] text-[#410002] dark:text-[#FFB4AB]"
                                }
                              >
                                {e.aTiempo ? "A tiempo" : "Con retraso"}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right font-semibold tabular-nums">
                              ${e.totalAcordado.toFixed(2)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
};

export default ReportesPage;
