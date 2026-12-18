export interface MedidaDestinatario {
  id: string;
  tipoPrendaId: string;
  tipoPrendaNombre: string;
  versionEsquema: number;
  unidad: string;
  valores: Record<string, number>;
  fechaToma: string;
  lugarToma: string;
  notas?: string | null;
}

export type GeneroPersona = "Hombre" | "Mujer" | "Unisex";

export interface DestinatarioDetalle {
  id: string;
  nombre: string;
  genero?: GeneroPersona | null;
  relacion?: string | null;
  notas?: string | null;
  medidas: MedidaDestinatario[];
}

export interface ClienteResumen {
  id: string;
  nombre: string;
  genero?: GeneroPersona | null;
  telefono?: string | null;
  email?: string | null;
  autorizadoSinAnticipo: boolean;
  cantidadDestinatarios: number;
}

export interface ClienteDetalle {
  id: string;
  nombre: string;
  genero?: GeneroPersona | null;
  telefono?: string | null;
  email?: string | null;
  notas?: string | null;
  autorizadoSinAnticipo: boolean;
  destinatarios: DestinatarioDetalle[];
}

export interface CrearClienteRequest {
  nombre: string;
  genero?: GeneroPersona | null;
  telefono?: string | null;
  email?: string | null;
  notas?: string | null;
}

export interface ActualizarClienteRequest {
  nombre: string;
  genero?: GeneroPersona | null;
  telefono?: string | null;
  email?: string | null;
  notas?: string | null;
}

export interface CrearDestinatarioRequest {
  nombre: string;
  genero?: GeneroPersona | null;
  relacion?: string | null;
  notas?: string | null;
}

export interface RegistrarMedidaRequest {
  tipoPrendaId: string;
  valores: Record<string, number>;
  lugarToma: string;
  notas?: string | null;
}
