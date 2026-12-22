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
  totalPagado?: number;
  saldoPendiente?: number;
  clienteAutorizadoSinAnticipo?: boolean;
  puedeIniciarProduccion?: boolean;
  puedeEntregarse?: boolean;
  fechaEntregaReal?: string | null;
  entregadoPorNombre?: string | null;
  recibidoPorNombre?: string | null;
  notasEntrega?: string | null;
  clienteTelefono?: string | null;
}

export interface RegistrarEntregaRequest {
  recibidoPorNombre?: string | null;
  notasEntrega?: string | null;
}

export interface MensajeSugeridoPedidoResponse {
  codigoPlantilla: string;
  titulo: string;
  mensajeRenderizado: string;
}

export interface EventoNotificacionResponse {
  id: string;
  pedidoId: string;
  codigoPlantilla: string;
  canal: string;
  contenidoGenerado: string;
  registradoPorNombre?: string | null;
  fechaCreacion: string;
}

export interface NotificacionesPedidoResponse {
  pedidoId: string;
  correlativo: string;
  clienteNombre: string;
  clienteTelefono?: string | null;
  sugeridos: MensajeSugeridoPedidoResponse[];
  historial: EventoNotificacionResponse[];
}

export interface RegistrarNotificacionRequest {
  codigoPlantilla: string;
  contenidoGenerado: string;
  canal?: string;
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
  totalPagado?: number;
  saldoPendiente?: number;
  clienteAutorizadoSinAnticipo?: boolean;
  puedeIniciarProduccion?: boolean;
  puedeEntregarse?: boolean;
  fechaEntregaReal?: string | null;
  entregadoPorNombre?: string | null;
  recibidoPorNombre?: string | null;
  notasEntrega?: string | null;
  clienteTelefono?: string | null;
}

export interface RegistrarEntregaRequest {
  recibidoPorNombre?: string | null;
  notasEntrega?: string | null;
}

export interface MensajeSugeridoPedidoResponse {
  codigoPlantilla: string;
  titulo: string;
  mensajeRenderizado: string;
}

export interface EventoNotificacionResponse {
  id: string;
  pedidoId: string;
  codigoPlantilla: string;
  canal: string;
  contenidoGenerado: string;
  registradoPorNombre?: string | null;
  fechaCreacion: string;
}

export interface NotificacionesPedidoResponse {
  pedidoId: string;
  correlativo: string;
  clienteNombre: string;
  clienteTelefono?: string | null;
  sugeridos: MensajeSugeridoPedidoResponse[];
  historial: EventoNotificacionResponse[];
}

export interface RegistrarNotificacionRequest {
  codigoPlantilla: string;
  contenidoGenerado: string;
  canal?: string;
}

export type TipoPago = "Anticipo" | "Abono" | "Liquidacion";
export type MetodoPago = "Efectivo" | "Transferencia" | "Tarjeta" | "Otro";
export type EstadoPago = "Confirmado" | "Anulado";

export interface PagoResponse {
  id: string;
  pedidoId: string;
  monto: number;
  tipo: TipoPago;
  metodo: MetodoPago;
  estado: EstadoPago;
  fechaPago: string;
  referencia?: string | null;
  observaciones?: string | null;
  registradoPorNombre?: string | null;
  fechaAnulacion?: string | null;
  anuladoPorNombre?: string | null;
  motivoAnulacion?: string | null;
  fechaCreacion: string;
}

export interface ResumenPagosPedidoResponse {
  pedidoId: string;
  totalAcordado: number;
  anticipoAcordado: number;
  totalPagado: number;
  saldoPendiente: number;
  clienteAutorizadoSinAnticipo: boolean;
  puedeIniciarProduccion: boolean;
  pagos: PagoResponse[];
}

export interface RegistrarPagoRequest {
  monto: number;
  tipo: TipoPago;
  metodo: MetodoPago;
  fechaPago?: string | null;
  referencia?: string | null;
  observaciones?: string | null;
}

export interface AnularPagoRequest {
  motivo: string;
}

export interface CompraMaterialDetalleRequest {
  nombreMaterial: string;
  unidad: string;
  cantidad: number;
  costoUnitarioReal: number;
}

export interface RegistrarCompraMaterialRequest {
  proveedor: string;
  fechaCompra?: string | null;
  numeroComprobante?: string | null;
  observaciones?: string | null;
  detalles: CompraMaterialDetalleRequest[];
}

export interface CompraMaterialDetalleResponse {
  id: string;
  nombreMaterial: string;
  unidad: string;
  cantidad: number;
  costoUnitarioReal: number;
  subtotalReal: number;
  cantidadAsignada: number;
  cantidadDisponible: number;
}

export interface CompraMaterialResponse {
  id: string;
  proveedor: string;
  numeroComprobante?: string | null;
  fechaCompra: string;
  totalReal: number;
  observaciones?: string | null;
  fechaCreacion: string;
  detalles: CompraMaterialDetalleResponse[];
}

export interface AsignarMaterialPrendaRequest {
  compraMaterialDetalleId: string;
  pedidoPrendaId: string;
  cantidadAsignada: number;
  cargoCliente: number;
  notas?: string | null;
}

export interface AsignacionMaterialResponse {
  id: string;
  compraMaterialDetalleId: string;
  nombreMaterial: string;
  unidad: string;
  proveedor: string;
  pedidoPrendaId: string;
  nombrePrendaSnapshot: string;
  nombreDestinatarioSnapshot: string;
  cantidadAsignada: number;
  costoRealAsignado: number;
  cargoCliente: number;
  notas?: string | null;
  fechaCreacion: string;
}
