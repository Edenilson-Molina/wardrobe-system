import { ComplejidadDiseno } from "@/features/cotizaciones/types/cotizaciones.interface";
import { EstadoPrendaPedido } from "@/features/pedidos/types/pedidos.interface";

export type ActividadProduccion =
  | "Corte"
  | "Costura"
  | "Prueba"
  | "Ajustes"
  | "RevisionFinal";

export type EstadoTareaProduccion =
  | "Bloqueada"
  | "Disponible"
  | "EnProgreso"
  | "Pausada"
  | "Completada"
  | "NoRequerida";

export type OrigenRegistroTiempo = "Automatico" | "Manual" | "Corregido";

export type EtapaKanban = ActividadProduccion | "Terminado";

export interface SesionTrabajoResponse {
  id: string;
  tareaProduccionId: string;
  inicio: string;
  fin?: string | null;
  minutosEfectivos?: number | null;
  origen: OrigenRegistroTiempo;
  registradoPorNombre?: string | null;
  motivoCorreccion?: string | null;
  corregidoPorNombre?: string | null;
  fechaCorreccion?: string | null;
}

export interface TareaProduccionResponse {
  id: string;
  pedidoPrendaId: string;
  actividad: ActividadProduccion;
  ciclo: number;
  orden: number;
  estado: EstadoTareaProduccion;
  tareaPredecesoraId?: string | null;
  minutosEfectivosTotales: number;
  tieneSesionActiva: boolean;
  sesionActiva?: SesionTrabajoResponse | null;
  motivoOmision?: string | null;
  omitidaPorNombre?: string | null;
  fechaOmision?: string | null;
  fechaCompletado?: string | null;
  sesiones: SesionTrabajoResponse[];
}

export interface PrendaKanbanCardResponse {
  prendaId: string;
  pedidoId: string;
  correlativo: string;
  clienteNombre: string;
  fechaPrometida: string;
  nombrePrenda: string;
  nombreDestinatario: string;
  complejidad: ComplejidadDiseno;
  estadoPrenda: EstadoPrendaPedido;
  etapaKanban: EtapaKanban;
  tareaActual?: TareaProduccionResponse | null;
  minutosTotalesPrenda: number;
  tareas: TareaProduccionResponse[];
}

export interface OmitirTareaRequest {
  motivo: string;
}

export interface CorregirSesionRequest {
  nuevoInicio: string;
  nuevoFin: string;
  motivo: string;
}
