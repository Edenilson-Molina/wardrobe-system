import { ComplejidadDiseno } from "@/features/cotizaciones/types/cotizaciones.interface";

export type EstadoPedido =
  | "Confirmado"
  | "EnProduccion"
  | "Terminado"
  | "Entregado"
  | "Cancelado";

export type EstadoPrendaPedido =
  | "Pendiente"
  | "EnProduccion"
  | "Terminada"
  | "Entregada";

export interface PedidoResumenResponse {
  id: string;
  correlativo: string;
  cotizacionId?: string | null;
  clienteId: string;
  clienteNombre: string;
  estado: EstadoPedido;
  fechaPrometida: string;
  fechaEstimada?: string | null;
  anticipoAcordado: number;
  totalAcordado: number;
  cantidadPrendas: number;
  fechaCreacion: string;
}

export interface PedidoPrendaResponse {
  id: string;
  destinatarioId: string;
  nombreDestinatarioSnapshot: string;
  tipoPrendaId: string;
  nombreTipoPrendaSnapshot: string;
  estado: EstadoPrendaPedido;
  complejidad: ComplejidadDiseno;
  telaPorCliente: boolean;
  precioManoObraAcordado: number;
  cargoMaterialesAcordado: number;
  precioTotalAcordado: number;
  medidasSnapshot?: Record<string, number> | null;
  notas?: string | null;
}

export interface PedidoObservacionResponse {
  id: string;
  contenido: string;
  autorNombre?: string | null;
  fechaCreacion: string;
}

export interface AgregarObservacionPedidoRequest {
  contenido: string;
}

export interface PedidoDetalleResponse {
  id: string;
  correlativo: string;
  cotizacionId?: string | null;
  clienteId: string;
  clienteNombre: string;
  estado: EstadoPedido;
  fechaPrometida: string;
  fechaEstimada?: string | null;
  anticipoAcordado: number;
  totalAcordado: number;
  observaciones?: string | null;
  fechaCreacion: string;
  prendas: PedidoPrendaResponse[];
  notasSeguimiento?: PedidoObservacionResponse[];
}
