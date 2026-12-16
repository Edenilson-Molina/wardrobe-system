import network from "@/services/network.services";
import {
  ActualizarEsquemaMedidaRequest,
  ActualizarPrecioBaseRequest,
  TipoPrendaResponse,
} from "../types/catalogo.interface";

export const getTiposPrendaService = async () => {
  return await network.get<TipoPrendaResponse[]>("/catalogo/tipos-prenda");
};

export const actualizarPrecioBaseService = async (
  id: string,
  payload: ActualizarPrecioBaseRequest
) => {
  return await network.patch<TipoPrendaResponse>(
    `/catalogo/tipos-prenda/${id}/precio`,
    payload
  );
};

export const actualizarEsquemaService = async (
  id: string,
  payload: ActualizarEsquemaMedidaRequest
) => {
  return await network.put<TipoPrendaResponse>(
    `/catalogo/tipos-prenda/${id}/esquema`,
    payload
  );
};
