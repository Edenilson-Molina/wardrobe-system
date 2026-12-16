export interface EsquemaMedidaResponse {
  id: string;
  version: number;
  unidad: string;
  camposRequeridos: string[];
  activo: boolean;
}

export type GeneroPrenda = "Hombre" | "Mujer" | "Unisex";

export interface TipoPrendaResponse {
  id: string;
  nombre: string;
  codigo: string;
  genero: GeneroPrenda;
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
