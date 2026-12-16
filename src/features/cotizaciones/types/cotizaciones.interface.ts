export type EstadoCotizacion =
  | "Borrador"
  | "Enviada"
  | "Aceptada"
  | "Rechazada"
  | "Vencida";

export type TipoAjustePrecio = "Ninguno" | "Fijo" | "Porcentual";

export type ComplejidadDiseno = "Basica" | "Media" | "Alta";

export interface CrearCotizacionDetalleRequest {
  destinatarioId: string;
  tipoPrendaId: string;
  cantidad: number;
  tipoAjuste: TipoAjustePrecio;
  valorAjuste: number;
  complejidad: ComplejidadDiseno;
  telaPorCliente: boolean;
  costoMaterialesReal: number;
  notas?: string | null;
}

export interface CrearCotizacionRequest {
  clienteId: string;
  margenMaterialesPorcentaje: number;
  fechaVencimiento?: string | null;
  observaciones?: string | null;
  detalles: CrearCotizacionDetalleRequest[];
}

export interface ConvertirCotizacionAPedidoRequest {
  fechaPrometida: string;
  fechaEstimada?: string | null;
  anticipoAcordado: number;
  observaciones?: string | null;
}

export interface CotizacionResumenResponse {
  id: string;
  correlativo: string;
  clienteId: string;
  clienteNombre: string;
  estado: EstadoCotizacion;
  totalManoObra: number;
  totalMaterialesCliente: number;
  totalCotizado: number;
  cantidadLineas: number;
  pedidoConvertidoId?: string | null;
  fechaCreacion: string;
  fechaVencimiento?: string | null;
}

export interface CotizacionDetalleItemResponse {
  id: string;
  destinatarioId: string;
  destinatarioNombre: string;
  tipoPrendaId: string;
  tipoPrendaNombre: string;
  cantidad: number;
  precioBaseUnitario: number;
  tipoAjuste: TipoAjustePrecio;
  valorAjuste: number;
  precioUnitarioManoObra: number;
  complejidad: ComplejidadDiseno;
  telaPorCliente: boolean;
  costoMaterialesReal: number;
  cargoMaterialesCliente: number;
  subtotal: number;
  notas?: string | null;
}

export interface CotizacionCompletaResponse {
  id: string;
  correlativo: string;
  clienteId: string;
  clienteNombre: string;
  clienteAutorizadoSinAnticipo: boolean;
  estado: EstadoCotizacion;
  margenMaterialesPorcentaje: number;
  totalManoObra: number;
  totalMaterialesCliente: number;
  totalCotizado: number;
  fechaVencimiento?: string | null;
  observaciones?: string | null;
  pedidoConvertidoId?: string | null;
  fechaCreacion: string;
  detalles: CotizacionDetalleItemResponse[];
}
