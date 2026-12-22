import network from "@/services/network.services";
import {
  ActualizarCapacidadRequest,
  ConfiguracionPlanificacionResponse,
  DisponibilidadEtapaItemRequest,
  GenerarPlanSemanalRequest,
  PlanProduccionDetalleResponse,
  PlanProduccionResumenResponse,
  ReprogramarBloqueRequest,
} from "../types/planificacion.interface";

export const getConfiguracionPlanificacionService = () =>
  network.get<ConfiguracionPlanificacionResponse>("/planificacion/configuracion");

export const actualizarCapacidadService = (payload: ActualizarCapacidadRequest) =>
  network.put<ConfiguracionPlanificacionResponse>(
    "/planificacion/configuracion/capacidad",
    payload
  );

export const actualizarDisponibilidadesService = (
  items: DisponibilidadEtapaItemRequest[]
) =>
  network.put<ConfiguracionPlanificacionResponse>(
    "/planificacion/configuracion/disponibilidades",
    { items }
  );

export const listPlanesService = () =>
  network.get<PlanProduccionResumenResponse[]>("/planificacion/planes");

export const getPlanByIdService = (id: string) =>
  network.get<PlanProduccionDetalleResponse>(`/planificacion/planes/${id}`);

export const generarPlanBorradorService = (payload: GenerarPlanSemanalRequest) =>
  network.post<PlanProduccionDetalleResponse>(
    "/planificacion/planes/generar-borrador",
    payload
  );

export const reprogramarBloqueService = (
  planId: string,
  bloqueId: string,
  payload: ReprogramarBloqueRequest
) =>
  network.put<PlanProduccionDetalleResponse>(
    `/planificacion/planes/${planId}/bloques/${bloqueId}`,
    payload
  );

export const confirmarPlanService = (id: string) =>
  network.post<PlanProduccionDetalleResponse>(
    `/planificacion/planes/${id}/confirmar`
  );

export const cerrarPlanService = (id: string) =>
  network.post<PlanProduccionDetalleResponse>(
    `/planificacion/planes/${id}/cerrar`
  );
