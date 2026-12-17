import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, Loader2, Ruler } from "lucide-react";

import { GarmentIcon } from "@/components/shared/GarmentIcon";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { getPedidoByIdService } from "../services/pedidos.services";
import { PedidoDetalleResponse } from "../types/pedidos.interface";

const PedidoDetallePage = () => {
  const { id } = useParams<{ id: string }>();
  const [pedido, setPedido] = useState<PedidoDetalleResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const cargar = async () => {
      if (!id) return;
      try {
        setIsLoading(true);
        setErrorMessage("");
        const { data } = await getPedidoByIdService(id);
        setPedido(data);
      } catch (error) {
        console.error("Error cargando pedido:", error);
        setErrorMessage("No fue posible cargar el detalle del pedido.");
      } finally {
        setIsLoading(false);
      }
    };
    void cargar();
  }, [id]);

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 py-8 text-sm text-[#4B463E] dark:text-[#B4C0CE]">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span>Cargando pedido...</span>
      </div>
    );
  }

  if (errorMessage || !pedido) {
    return (
      <p className="text-sm text-[#BA1A1A] dark:text-[#FFB4AB]">
        {errorMessage || "Pedido no encontrado."}
      </p>
    );
  }

  const saldoPendiente = Math.max(0, pedido.totalAcordado - pedido.anticipoAcordado);
  const porcentajeAnticipo =
    pedido.totalAcordado > 0
      ? Math.min(100, Math.round((pedido.anticipoAcordado / pedido.totalAcordado) * 100))
      : 0;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          to="/pedidos"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7C5730] hover:underline dark:text-[#EEBD8E]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver a pedidos
        </Link>
      </div>

      <section className="flex flex-col justify-between gap-4 border-b border-[#CDC6BA]/60 pb-5 dark:border-[#2B3B4E]/50 md:flex-row md:items-end">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] tabular-nums text-[#7C5730] dark:text-[#EEBD8E]">
              {pedido.correlativo}
            </span>
            <Badge variant="outline">{pedido.estado}</Badge>
          </div>
          <h1 className="font-['Crimson_Pro',serif] text-3xl font-semibold text-[#254D70] dark:text-[#EDF2F7]">
            {pedido.clienteNombre}
          </h1>
          <p className="mt-1 inline-flex items-center gap-2 text-xs text-[#4B463E] dark:text-[#B4C0CE]">
            <Calendar className="h-3.5 w-3.5" />
            Fecha prometida: {new Date(pedido.fechaPrometida).toLocaleDateString()}
            {pedido.cotizacionId && (
              <>
                {" · "}
                <Link
                  to={`/cotizaciones/${pedido.cotizacionId}`}
                  className="font-medium text-[#7C5730] underline dark:text-[#EEBD8E]"
                >
                  Ver cotización origen
                </Link>
              </>
            )}
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total acordado (snapshot)</CardDescription>
            <CardTitle className="font-['Crimson_Pro',serif] text-2xl tabular-nums">
              ${pedido.totalAcordado.toFixed(2)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Anticipo acordado</CardDescription>
            <CardTitle className="font-['Crimson_Pro',serif] text-2xl tabular-nums">
              ${pedido.anticipoAcordado.toFixed(2)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Saldo estimado</CardDescription>
            <CardTitle className="font-['Crimson_Pro',serif] text-2xl tabular-nums text-[#7C5730] dark:text-[#EEBD8E]">
              ${saldoPendiente.toFixed(2)}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="space-y-2 rounded-2xl border border-[#CDC6BA]/60 bg-white p-4 dark:border-[#2B3B4E]/60 dark:bg-[#111C2B]">
        <div className="flex items-center justify-between text-xs font-medium text-[#4B463E] dark:text-[#B4C0CE]">
          <span>Progreso de pago acordado</span>
          <span className="tabular-nums font-semibold text-[#1E1B14] dark:text-[#EDF2F7]">
            {porcentajeAnticipo}% cubierto
          </span>
        </div>
        <Progress value={porcentajeAnticipo} />
      </div>

      <section className="space-y-4">
        <h2 className="font-['Crimson_Pro',serif] text-2xl font-semibold text-[#254D70] dark:text-[#EDF2F7]">
          Prendas y snapshots históricos ({pedido.prendas.length})
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          {pedido.prendas.map((prenda, idx) => (
            <Card key={prenda.id}>
              <CardHeader className="flex flex-row items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#F5EDE1] dark:bg-[#162436]">
                    <GarmentIcon
                      codigoOrNombre={prenda.nombreTipoPrendaSnapshot}
                      className="h-5 w-5 text-[#7C5730] dark:text-[#EEBD8E]"
                    />
                  </div>
                  <div>
                    <CardTitle className="text-base">
                      #{idx + 1} · {prenda.nombreTipoPrendaSnapshot}
                    </CardTitle>
                    <CardDescription>
                      Para: {prenda.nombreDestinatarioSnapshot} · {prenda.complejidad}
                    </CardDescription>
                  </div>
                </div>
                <Badge variant="outline">{prenda.estado}</Badge>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                  <span>
                    Mano de obra: ${prenda.precioManoObraAcordado.toFixed(2)} · Materiales: $
                    {prenda.cargoMaterialesAcordado.toFixed(2)}
                  </span>
                  <span className="rounded-full bg-[#FFEEE0] px-2.5 py-0.5 text-sm font-semibold tabular-nums text-[#472A06] dark:bg-[#332414] dark:text-[#FFDCBD]">
                    ${prenda.precioTotalAcordado.toFixed(2)}
                  </span>
                </div>

                <div className="border-t border-[#CDC6BA]/40 pt-3 dark:border-[#2B3B4E]/40">
                  <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.06em] text-[#4B463E] dark:text-[#B4C0CE]">
                    <Ruler className="h-3.5 w-3.5" />
                    Snapshot de medidas (cm)
                  </p>
                  {prenda.medidasSnapshot ? (
                    <div className="flex flex-wrap gap-1.5">
                      {Object.entries(prenda.medidasSnapshot).map(([k, v]) => (
                        <Badge key={k} variant="outline" className="font-mono text-xs">
                          {k}: {String(v)}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                      Sin medidas registradas al momento de confirmar el pedido.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
};

export default PedidoDetallePage;
