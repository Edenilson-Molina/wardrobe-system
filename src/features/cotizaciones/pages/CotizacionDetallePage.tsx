import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRightCircle,
  CheckCircle2,
  Loader2,
  Send,
  XCircle,
} from "lucide-react";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  cambiarEstadoCotizacionService,
  convertirCotizacionAPedidoService,
  getCotizacionByIdService,
} from "../services/cotizaciones.services";
import { CotizacionCompletaResponse, EstadoCotizacion } from "../types/cotizaciones.interface";

const calcularFechaMinimaInput = () => {
  const cursor = new Date();
  let habiles = 0;
  while (habiles < 3) {
    cursor.setDate(cursor.getDate() + 1);
    if (cursor.getDay() !== 0) {
      habiles++;
    }
  }
  return cursor.toISOString().slice(0, 10);
};

const CotizacionDetallePage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [cotizacion, setCotizacion] = useState<CotizacionCompletaResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const [fechaPrometida, setFechaPrometida] = useState(calcularFechaMinimaInput);
  const [anticipo, setAnticipo] = useState("0");
  const [obsPedido, setObsPedido] = useState("");

  useEffect(() => {
    const cargar = async () => {
      if (!id) return;
      try {
        setIsLoading(true);
        setErrorMessage("");
        const { data } = await getCotizacionByIdService(id);
        setCotizacion(data);
        if (!data.clienteAutorizadoSinAnticipo && data.totalCotizado > 0) {
          setAnticipo((data.totalCotizado * 0.5).toFixed(2));
        }
      } catch (error) {
        console.error("Error cargando cotización:", error);
        setErrorMessage("No fue posible cargar la cotización.");
      } finally {
        setIsLoading(false);
      }
    };
    void cargar();
  }, [id]);

  const cambiarEstado = async (nuevoEstado: EstadoCotizacion) => {
    if (!cotizacion) return;
    try {
      setIsUpdating(true);
      setErrorMessage("");
      const { data } = await cambiarEstadoCotizacionService(cotizacion.id, nuevoEstado);
      setCotizacion(data);
    } catch (error) {
      console.error("Error cambiando estado:", error);
      setErrorMessage("No fue posible actualizar el estado de la cotización.");
    } finally {
      setIsUpdating(false);
    }
  };

  const onConvertirSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!cotizacion) return;

    try {
      setIsUpdating(true);
      setErrorMessage("");
      const { data } = await convertirCotizacionAPedidoService(cotizacion.id, {
        fechaPrometida: new Date(`${fechaPrometida}T18:00:00Z`).toISOString(),
        anticipoAcordado: Number(anticipo) || 0,
        observaciones: obsPedido.trim() || null,
      });
      navigate(`/pedidos/${data.id}`);
    } catch (error: unknown) {
      console.error("Error convirtiendo a pedido:", error);
      const errMsg =
        (error as { response?: { data?: { detail?: string; message?: string } } })?.response
          ?.data?.detail ||
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "No fue posible convertir la cotización en pedido.";
      setErrorMessage(errMsg);
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 py-8 text-sm text-[#4B463E] dark:text-[#B4C0CE]">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span>Cargando cotización...</span>
      </div>
    );
  }

  if (!cotizacion) {
    return (
      <p className="text-sm text-[#4B463E] dark:text-[#B4C0CE]">
        Cotización no encontrada.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          to="/cotizaciones"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7C5730] hover:underline dark:text-[#EEBD8E]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver a cotizaciones
        </Link>
      </div>

      <section className="flex flex-col justify-between gap-4 border-b border-[#CDC6BA]/60 pb-5 dark:border-[#2B3B4E]/50 md:flex-row md:items-end">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.08em] tabular-nums text-[#7C5730] dark:text-[#EEBD8E]">
              {cotizacion.correlativo}
            </span>
            <Badge variant="outline">{cotizacion.estado}</Badge>
          </div>
          <h1 className="font-['Crimson_Pro',serif] text-3xl font-semibold text-[#1E1B14] dark:text-[#EDF2F7]">
            {cotizacion.clienteNombre}
          </h1>
          <p className="text-xs text-[#4B463E] dark:text-[#B4C0CE]">
            Margen sobre materiales: {cotizacion.margenMaterialesPorcentaje}% ·{" "}
            {cotizacion.clienteAutorizadoSinAnticipo
              ? "Autorizado sin anticipo"
              : "Requiere anticipo"}
          </p>
        </div>

        {!cotizacion.pedidoConvertidoId && (
          <div className="flex flex-wrap gap-2">
            {cotizacion.estado === "Borrador" && (
              <Button
                variant="outline"
                disabled={isUpdating}
                onClick={() => void cambiarEstado("Enviada")}
              >
                <Send className="h-4 w-4" />
                Marcar enviada
              </Button>
            )}
            {(cotizacion.estado === "Borrador" || cotizacion.estado === "Enviada") && (
              <>
                <Button
                  disabled={isUpdating}
                  onClick={() => void cambiarEstado("Aceptada")}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Aceptar
                </Button>
                <Button
                  variant="destructive"
                  disabled={isUpdating}
                  onClick={() => void cambiarEstado("Rechazada")}
                >
                  <XCircle className="h-4 w-4" />
                  Rechazar
                </Button>
              </>
            )}
          </div>
        )}
      </section>

      <ErrorBanner message={errorMessage} onDismiss={() => setErrorMessage("")} />

      {cotizacion.pedidoConvertidoId && (
        <div className="flex items-center justify-between rounded-2xl border border-[#1F6E43]/40 bg-[#1F6E43]/10 p-4 dark:bg-[#1F6E43]/20">
          <span className="text-sm font-medium text-[#1F6E43] dark:text-[#7CE0A6]">
            Esta cotización ya fue convertida en un pedido confirmado.
          </span>
          <Button asChild size="sm">
            <Link to={`/pedidos/${cotizacion.pedidoConvertidoId}`}>Ver pedido</Link>
          </Button>
        </div>
      )}

      {/* Resumen económico */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Mano de obra</CardDescription>
            <CardTitle className="font-['Crimson_Pro',serif] text-2xl tabular-nums">
              ${cotizacion.totalManoObra.toFixed(2)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Materiales al cliente</CardDescription>
            <CardTitle className="font-['Crimson_Pro',serif] text-2xl tabular-nums">
              ${cotizacion.totalMaterialesCliente.toFixed(2)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total cotizado</CardDescription>
            <CardTitle className="font-['Crimson_Pro',serif] text-2xl tabular-nums text-[#7C5730] dark:text-[#EEBD8E]">
              ${cotizacion.totalCotizado.toFixed(2)}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Detalle de prendas */}
      <Card>
        <CardHeader>
          <CardTitle className="font-['Crimson_Pro',serif] text-xl">
            Prendas cotizadas
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {cotizacion.detalles.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-2 rounded-xl border border-[#CDC6BA]/60 bg-[#FBF3E6]/60 p-4 dark:border-[#2B3B4E] dark:bg-[#162436]/60 sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-semibold text-[#1E1B14] dark:text-[#EDF2F7]">
                  {item.cantidad}x {item.tipoPrendaNombre} · {item.destinatarioNombre}
                </p>
                <p className="text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                  Complejidad: {item.complejidad} · Mano de obra: $
                  {item.precioUnitarioManoObra.toFixed(2)} c/u · Materiales: $
                  {item.cargoMaterialesCliente.toFixed(2)}
                  {item.telaPorCliente ? " · Tela por cliente" : ""}
                </p>
              </div>
              <span className="rounded-full bg-[#FFEEE0] px-3 py-1 text-sm font-semibold tabular-nums text-[#472A06] dark:bg-[#332414] dark:text-[#FFDCBD]">
                ${item.subtotal.toFixed(2)}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Conversión a pedido */}
      {cotizacion.estado === "Aceptada" && !cotizacion.pedidoConvertidoId && (
        <Card className="border-[#B4885D]/50">
          <CardHeader>
            <CardTitle className="font-['Crimson_Pro',serif] text-2xl">
              Convertir a pedido confirmado
            </CardTitle>
            <CardDescription>
              Genera el correlativo PED-YYYY-NNNN y guarda la instantánea histórica de precios y medidas.{" "}
              <Link
                to={`/clientes/${cotizacion.clienteId}`}
                className="font-medium text-[#7C5730] underline dark:text-[#EEBD8E]"
              >
                Revisar o tomar medidas del cliente
              </Link>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={onConvertirSubmit} className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="ped-fecha">Fecha prometida (mín. 3 días hábiles)</Label>
                <Input
                  id="ped-fecha"
                  type="date"
                  min={calcularFechaMinimaInput()}
                  value={fechaPrometida}
                  onChange={(e) => setFechaPrometida(e.target.value)}
                  required
                  className="h-11 rounded-[10px]"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ped-anticipo">Anticipo acordado ($)</Label>
                <Input
                  id="ped-anticipo"
                  type="number"
                  step="0.01"
                  min="0"
                  value={anticipo}
                  onChange={(e) => setAnticipo(e.target.value)}
                  required
                  className="h-11 rounded-[10px]"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ped-obs">Observaciones del pedido</Label>
                <Input
                  id="ped-obs"
                  value={obsPedido}
                  onChange={(e) => setObsPedido(e.target.value)}
                  placeholder="Opcional"
                  className="h-11 rounded-[10px]"
                />
              </div>

              <div className="flex justify-end sm:col-span-3">
                <Button type="submit" className="h-11 px-6" disabled={isUpdating}>
                  {isUpdating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Confirmando pedido...
                    </>
                  ) : (
                    <>
                      <ArrowRightCircle className="h-4 w-4" />
                      Confirmar y crear pedido
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CotizacionDetallePage;
