import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertTriangle,
  ArrowRightCircle,
  CheckCircle2,
  Loader2,
  Ruler,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { MedidaDestinatario } from "@/features/clientes/types/clientes.interface";
import {
  CotizacionCompletaResponse,
  CotizacionDetalleItemResponse,
} from "../types/cotizaciones.interface";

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

const convertirSchema = z.object({
  fechaPrometida: z.string().min(1, "Selecciona la fecha prometida."),
  anticipo: z
    .string()
    .trim()
    .min(1, "Ingresa el anticipo.")
    .refine(
      (v) => !Number.isNaN(Number(v)) && Number(v) >= 0,
      "El anticipo no puede ser negativo."
    ),
  obsPedido: z
    .string()
    .max(600, "Máximo 600 caracteres.")
    .optional()
    .or(z.literal("")),
});

export type ConvertirFormValues = z.infer<typeof convertirSchema>;

interface ConvertirPedidoCardProps {
  cotizacion: CotizacionCompletaResponse;
  isUpdating: boolean;
  getUltimaMedida: (
    destinatarioId: string,
    tipoPrendaId: string
  ) => MedidaDestinatario | null;
  onTomarMedidas: (item: CotizacionDetalleItemResponse) => void;
  onSubmit: (values: ConvertirFormValues) => Promise<void>;
}

export function ConvertirPedidoCard({
  cotizacion,
  isUpdating,
  getUltimaMedida,
  onTomarMedidas,
  onSubmit,
}: ConvertirPedidoCardProps) {
  const form = useForm<ConvertirFormValues>({
    resolver: zodResolver(convertirSchema),
    mode: "onTouched",
    defaultValues: {
      fechaPrometida: calcularFechaMinimaInput(),
      anticipo: "0",
      obsPedido: "",
    },
  });

  useEffect(() => {
    if (!cotizacion.clienteAutorizadoSinAnticipo && cotizacion.totalCotizado > 0) {
      form.setValue("anticipo", (cotizacion.totalCotizado * 0.5).toFixed(2));
    }
  }, [cotizacion.clienteAutorizadoSinAnticipo, cotizacion.totalCotizado, form]);

  const faltanMedidas = cotizacion.detalles.some(
    (item) => !getUltimaMedida(item.destinatarioId, item.tipoPrendaId)
  );

  return (
    <Card className="border-[#B4885D]/50 print:hidden">
      <CardHeader>
        <CardTitle className="font-['Crimson_Pro',serif] text-2xl">
          Convertir a pedido confirmado
        </CardTitle>
        <CardDescription>
          Genera el pedido con código PED-YYYY-NNNN y fija los precios y medidas
          actuales para iniciar confección.{" "}
          <Link
            to={`/clientes/${cotizacion.clienteId}`}
            className="font-medium text-[#7C5730] underline dark:text-[#EEBD8E]"
          >
            Revisar o tomar medidas del cliente
          </Link>
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2.5 rounded-xl border border-[#CDC6BA]/70 bg-[#FBF3E6]/60 p-4 dark:border-[#2B3B4E] dark:bg-[#162436]/50">
          <div className="flex items-center gap-2">
            <Ruler className="h-4 w-4 text-[#7C5730] dark:text-[#EEBD8E]" />
            <span className="text-xs font-semibold uppercase tracking-[0.06em] text-[#4B463E] dark:text-[#B4C0CE]">
              Verificación de medidas antes de confirmar
            </span>
          </div>

          <div className="space-y-2">
            {cotizacion.detalles.map((item) => {
              const medida = getUltimaMedida(
                item.destinatarioId,
                item.tipoPrendaId
              );
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-2 rounded-lg border border-[#CDC6BA]/60 bg-white px-3.5 py-2.5 dark:border-[#2B3B4E] dark:bg-[#111C2B] sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-2.5">
                    {medida ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1F6E43] dark:text-[#7CE0A6]" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 shrink-0 text-[#B4885D] dark:text-[#EEBD8E]" />
                    )}
                    <div className="text-sm">
                      <span className="font-medium text-[#1E1B14] dark:text-[#EDF2F7]">
                        {item.tipoPrendaNombre} · {item.destinatarioNombre}
                      </span>
                      <p className="text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                        {medida
                          ? `Medidas listas (${new Date(medida.fechaToma).toLocaleDateString()})`
                          : "Faltan medidas registradas"}
                      </p>
                    </div>
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    variant={medida ? "outline" : "default"}
                    onClick={() => onTomarMedidas(item)}
                  >
                    <Ruler className="h-3.5 w-3.5" />
                    {medida ? "Actualizar" : "Tomar medidas ahora"}
                  </Button>
                </div>
              );
            })}
          </div>
        </div>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            noValidate
            className="grid gap-4 sm:grid-cols-3"
          >
            <FormField
              control={form.control}
              name="fechaPrometida"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Fecha prometida (mín. 3 días hábiles)</FormLabel>
                  <FormControl>
                    <DatePicker
                      value={field.value}
                      onChange={field.onChange}
                      min={calcularFechaMinimaInput()}
                      allowClear={false}
                      className="h-11 rounded-[10px]"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="anticipo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Anticipo acordado ($)</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="number"
                      step="0.01"
                      min="0"
                      className="h-11 rounded-[10px]"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="obsPedido"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Observaciones del pedido</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Opcional"
                      className="h-11 rounded-[10px]"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end sm:col-span-3">
              <Button
                type="submit"
                className="h-11 px-6"
                disabled={isUpdating || faltanMedidas}
              >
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
        </Form>
      </CardContent>
    </Card>
  );
}
