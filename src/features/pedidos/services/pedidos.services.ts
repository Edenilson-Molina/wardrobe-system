import network from "@/services/network.services";
import {
  AgregarObservacionPedidoRequest,
  AnularPagoRequest,
  AsignacionMaterialResponse,
  AsignarMaterialPrendaRequest,
  CompraMaterialResponse,
  EstadoPedido,
  EventoNotificacionResponse,
  NotificacionesPedidoResponse,
  PagoResponse,
  PedidoDetalleResponse,
  PedidoObservacionResponse,
  PedidoResumenResponse,
  RegistrarCompraMaterialRequest,
  RegistrarEntregaRequest,
  RegistrarNotificacionRequest,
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

export const registrarEntregaPedidoService = (
  id: string,
  payload: RegistrarEntregaRequest
) => network.post<PedidoDetalleResponse>(`/pedidos/${id}/entregar`, payload);

export const getNotificacionesPedidoService = (pedidoId: string) =>
  network.get<NotificacionesPedidoResponse>(`/notificaciones/pedidos/${pedidoId}`);

export const registrarEventoNotificacionService = (
  pedidoId: string,
  payload: RegistrarNotificacionRequest
) =>
  network.post<EventoNotificacionResponse>(
    `/notificaciones/pedidos/${pedidoId}/registrar`,
    payload
  );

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

export const downloadFichaPedidoPdfService = (pedidoId: string) =>
  network.get<Blob>(`/pedidos/${pedidoId}/ficha-pdf`, {
    responseType: "blob",
  });
