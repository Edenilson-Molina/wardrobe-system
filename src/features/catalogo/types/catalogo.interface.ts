export interface EsquemaMedidaResponse {
  id: string;
  version: number;
  unidad: string;
  camposRequeridos: string[];
  activo: boolean;
}

export interface TipoPrendaResponse {
  id: string;
  nombre: string;
  codigo: string;
  precioBase: number;
  activo: boolean;
  esquemaActivo: EsquemaMedidaResponse | null;
}

export interface ActualizarPrecioBaseRequest {
  precioBase: number;
}

export interface ActualizarEsquemaMedidaRequest {
  camposRequeridos: string[];
  unidad: string;
}
