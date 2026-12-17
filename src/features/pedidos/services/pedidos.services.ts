import network from "@/services/network.services";
import {
  AgregarObservacionPedidoRequest,
  EstadoPedido,
  PedidoDetalleResponse,
  PedidoObservacionResponse,
  PedidoResumenResponse,
} from "../types/pedidos.interface";

export const listPedidosService = (params?: {
  estado?: EstadoPedido;
  q?: string;
}) =>
  network.get<PedidoResumenResponse[]>("/pedidos", {
    params,
  });

export const getPedidoByIdService = (id: string) =>
  network.get<PedidoDetalleResponse>(`/pedidos/${id}`);

export const agregarObservacionPedidoService = (
  id: string,
  payload: AgregarObservacionPedidoRequest
) => network.post<PedidoObservacionResponse>(`/pedidos/${id}/observaciones`, payload);
