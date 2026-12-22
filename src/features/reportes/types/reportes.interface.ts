import { ActividadProduccion } from "@/features/produccion/types/produccion.interface";

export interface TiempoPorActividadReporteResponse {
  actividad: ActividadProduccion;
  tareasCompletadas: number;
  minutosTotales: number;
  promedioMinutos: number;
}

export interface EntregaRecienteReporteResponse {
  pedidoId: string;
  correlativo: string;
  clienteNombre: string;
  fechaPrometida: string;
  fechaEntregaReal: string;
  aTiempo: boolean;
  totalAcordado: number;
  recibidoPorNombre?: string | null;
}

export interface ResumenReportesResponse {
  pedidosTotales: number;
  pedidosEntregados: number;
  pedidosEnProduccion: number;
  pedidosTerminadosPendientesEntrega: number;
  entregasATiempo: number;
  entregasConRetraso: number;
  porcentajeCumplimiento: number;
  totalFacturado: number;
  totalCobrado: number;
  saldoPendienteTotal: number;
  minutosTotalesInvertidos: number;
  prendasTerminadas: number;
  tiemposPorActividad: TiempoPorActividadReporteResponse[];
  entregasRecientes: EntregaRecienteReporteResponse[];
}
