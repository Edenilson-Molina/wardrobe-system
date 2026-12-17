import network from "@/services/network.services";
import {
  AgregarObservacionPedidoRequest,
  AnularPagoRequest,
  AsignacionMaterialResponse,
  AsignarMaterialPrendaRequest,
  CompraMaterialResponse,
  EstadoPedido,
  PagoResponse,
  PedidoDetalleResponse,
  PedidoObservacionResponse,
  PedidoResumenResponse,
  RegistrarCompraMaterialRequest,
  RegistrarPagoRequest,
  ResumenPagosPedidoResponse,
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

export const habilitarProduccionPedidoService = (id: string) =>
  network.post<PedidoDetalleResponse>(`/pedidos/${id}/habilitar-produccion`);

export const listPagosPedidoService = (pedidoId: string) =>
  network.get<ResumenPagosPedidoResponse>(`/pedidos/${pedidoId}/pagos`);

export const registrarPagoPedidoService = (
  pedidoId: string,
  payload: RegistrarPagoRequest
) => network.post<PagoResponse>(`/pedidos/${pedidoId}/pagos`, payload);

export const anularPagoService = (pagoId: string, payload: AnularPagoRequest) =>
  network.post<PagoResponse>(`/pagos/${pagoId}/anular`, payload);

export const listComprasMaterialService = (q?: string) =>
  network.get<CompraMaterialResponse[]>("/materiales/compras", {
    params: q ? { q } : undefined,
  });

export const registrarCompraMaterialService = (
  payload: RegistrarCompraMaterialRequest
) => network.post<CompraMaterialResponse>("/materiales/compras", payload);

export const listAsignacionesMaterialPedidoService = (pedidoId: string) =>
  network.get<AsignacionMaterialResponse[]>(`/pedidos/${pedidoId}/materiales`);

export const asignarMaterialPrendaService = (
  pedidoId: string,
  payload: AsignarMaterialPrendaRequest
) =>
  network.post<AsignacionMaterialResponse>(
    `/pedidos/${pedidoId}/materiales/asignaciones`,
    payload
  );
