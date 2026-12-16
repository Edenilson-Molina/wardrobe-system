import network from "@/services/network.services";
import {
  EstadoPedido,
  PedidoDetalleResponse,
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
