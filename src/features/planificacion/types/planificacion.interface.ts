import {
  ActividadProduccion,
  EstadoTareaProduccion,
} from "@/features/produccion/types/produccion.interface";

export type EstadoPlanProduccion = "Borrador" | "Confirmado" | "Cerrado";

export type EstadoBloquePlanificado =
  | "Pendiente"
  | "EnCurso"
  | "Completado"
  | "Reprogramado"
  | "Cancelado";

export type DiaSemana =
  | "Sunday"
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday";

export interface ConfiguracionCapacidadResponse {
  id: string;
  capacidadPuntosSemanal: number;
  metaPrendasSemanal: number;
  puntosBasica: number;
  puntosMedia: number;
  puntosAlta: number;
  minutosBasica: number;
  minutosMedia: number;
  minutosAlta: number;
}

export interface DisponibilidadEtapaResponse {
  id: string;
  actividad: ActividadProduccion;
  diaSemana: DiaSemana;
  minutosDisponibles: number;
  activa: boolean;
}

export interface ConfiguracionPlanificacionResponse {
  capacidad: ConfiguracionCapacidadResponse;
  disponibilidades: DisponibilidadEtapaResponse[];
}

export interface ActualizarCapacidadRequest {
  capacidadPuntosSemanal: number;
  metaPrendasSemanal: number;
  puntosBasica: number;
  puntosMedia: number;
  puntosAlta: number;
  minutosBasica: number;
  minutosMedia: number;
  minutosAlta: number;
}

export interface DisponibilidadEtapaItemRequest {
  actividad: ActividadProduccion;
  diaSemana: DiaSemana;
  minutosDisponibles: number;
  activa: boolean;
}

export interface GenerarPlanSemanalRequest {
  semanaInicio: string;
  capacidadPuntos?: number | null;
  metaPrendas?: number | null;
  notas?: string | null;
}

export interface ReprogramarBloqueRequest {
  fecha: string;
  minutosPlanificados: number;
  estado?: EstadoBloquePlanificado;
  notas?: string | null;
}

export interface PlanPrendaResumenResponse {
  id: string;
  pedidoPrendaId: string;
  pedidoId: string;
  correlativo: string;
  clienteNombre: string;
  nombrePrenda: string;
  nombreDestinatario: string;
  complejidad: "Basica" | "Media" | "Alta";
  fechaPrometida: string;
  estadoPrenda: string;
  puntosAsignados: number;
  prioridad: number;
}

export interface BloquePlanificadoResponse {
  id: string;
  tareaProduccionId: string;
  pedidoPrendaId: string;
  pedidoId: string;
  correlativo: string;
  clienteNombre: string;
  nombrePrenda: string;
  actividad: ActividadProduccion;
  ciclo: number;
  estadoTarea: EstadoTareaProduccion;
  fecha: string;
  minutosPlanificados: number;
  minutosEfectivosReales: number;
  estado: EstadoBloquePlanificado;
  notas?: string | null;
}

export interface MetricasPlanSemanalResponse {
  puntosPlanificados: number;
  puntosEjecutados: number;
  minutosPlanificados: number;
  minutosEfectivosReales: number;
  prendasPlanificadas: number;
  prendasTerminadas: number;
  prendasEnProceso: number;
}

export interface PlanProduccionResumenResponse {
  id: string;
  semanaInicio: string;
  semanaFin: string;
  capacidadPuntos: number;
  metaPrendas: number;
  estado: EstadoPlanProduccion;
  cantidadPrendas: number;
  cantidadBloques: number;
  puntosPlanificados: number;
  fechaConfirmacion?: string | null;
}

export interface PlanProduccionDetalleResponse {
  id: string;
  semanaInicio: string;
  semanaFin: string;
  capacidadPuntos: number;
  metaPrendas: number;
  estado: EstadoPlanProduccion;
  notas?: string | null;
  fechaConfirmacion?: string | null;
  metricas: MetricasPlanSemanalResponse;
  prendas: PlanPrendaResumenResponse[];
  bloques: BloquePlanificadoResponse[];
}
