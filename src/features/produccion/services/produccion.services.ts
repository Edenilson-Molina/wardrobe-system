import network from "@/services/network.services";
import {
  CorregirSesionRequest,
  OmitirTareaRequest,
  PrendaKanbanCardResponse,
  TareaProduccionResponse,
} from "../types/produccion.interface";

export const getTableroKanbanService = () =>
  network.get<PrendaKanbanCardResponse[]>("/produccion/tablero");

export const listTareasByPedidoService = (pedidoId: string) =>
  network.get<TareaProduccionResponse[]>(`/pedidos/${pedidoId}/tareas`);

export const iniciarSesionTareaService = (tareaId: string) =>
  network.post<TareaProduccionResponse>(
    `/produccion/tareas/${tareaId}/sesiones/iniciar`
  );

export const finalizarSesionService = (sesionId: string) =>
  network.post<TareaProduccionResponse>(
    `/produccion/sesiones/${sesionId}/finalizar`
  );

export const corregirSesionService = (
  sesionId: string,
  payload: CorregirSesionRequest
) =>
  network.put<TareaProduccionResponse>(
    `/produccion/sesiones/${sesionId}/corregir`,
    payload
  );

export const completarTareaService = (tareaId: string) =>
  network.post<TareaProduccionResponse>(
    `/produccion/tareas/${tareaId}/completar`
  );

export const omitirTareaService = (
  tareaId: string,
  payload: OmitirTareaRequest
) =>
  network.post<TareaProduccionResponse>(
    `/produccion/tareas/${tareaId}/omitir`,
    payload
  );

export const abrirNuevoCicloAjustesService = (prendaId: string) =>
  network.post<TareaProduccionResponse[]>(
    `/produccion/prendas/${prendaId}/ciclo-ajustes`
  );

export const retrocederTareaService = (tareaId: string) =>
  network.post<TareaProduccionResponse>(
    `/produccion/tareas/${tareaId}/retroceder`
  );
