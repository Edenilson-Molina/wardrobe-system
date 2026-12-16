import network from "@/services/network.services";
import { PedidoDetalleResponse } from "@/features/pedidos/types/pedidos.interface";
import {
  ConvertirCotizacionAPedidoRequest,
  CotizacionCompletaResponse,
  CotizacionResumenResponse,
  CrearCotizacionRequest,
  EstadoCotizacion,
} from "../types/cotizaciones.interface";

export const listCotizacionesService = (params?: {
  estado?: EstadoCotizacion;
  q?: string;
}) =>
  network.get<CotizacionResumenResponse[]>("/cotizaciones", {
    params,
  });

export const getCotizacionByIdService = (id: string) =>
  network.get<CotizacionCompletaResponse>(`/cotizaciones/${id}`);

export const createCotizacionService = (payload: CrearCotizacionRequest) =>
  network.post<CotizacionCompletaResponse>("/cotizaciones", payload);

export const cambiarEstadoCotizacionService = (
  id: string,
  estado: EstadoCotizacion
) =>
  network.patch<CotizacionCompletaResponse>(`/cotizaciones/${id}/estado`, {
    estado,
  });

export const convertirCotizacionAPedidoService = (
  id: string,
  payload: ConvertirCotizacionAPedidoRequest
) =>
  network.post<PedidoDetalleResponse>(
    `/cotizaciones/${id}/convertir-pedido`,
    payload
  );
