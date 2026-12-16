import network from "@/services/network.services";
import {
  ActualizarClienteRequest,
  ClienteDetalle,
  ClienteResumen,
  CrearClienteRequest,
  CrearDestinatarioRequest,
  DestinatarioDetalle,
  MedidaDestinatario,
  RegistrarMedidaRequest,
} from "../types/clientes.interface";

export const searchClientesService = async (query?: string) => {
  return await network.get<ClienteResumen[]>("/clientes", {
    params: query ? { q: query } : undefined,
  });
};

export const getClienteByIdService = async (id: string) => {
  return await network.get<ClienteDetalle>(`/clientes/${id}`);
};

export const createClienteService = async (payload: CrearClienteRequest) => {
  return await network.post<ClienteDetalle>("/clientes", payload);
};

export const updateClienteService = async (
  id: string,
  payload: ActualizarClienteRequest
) => {
  return await network.put<ClienteDetalle>(`/clientes/${id}`, payload);
};

export const autorizarSinAnticipoService = async (
  id: string,
  autorizado: boolean
) => {
  return await network.patch<ClienteDetalle>(
    `/clientes/${id}/excepcion-anticipo`,
    { autorizado }
  );
};

export const addDestinatarioService = async (
  clienteId: string,
  payload: CrearDestinatarioRequest
) => {
  return await network.post<DestinatarioDetalle>(
    `/clientes/${clienteId}/destinatarios`,
    payload
  );
};

export const registrarMedidaService = async (
  clienteId: string,
  destinatarioId: string,
  payload: RegistrarMedidaRequest
) => {
  return await network.post<MedidaDestinatario>(
    `/clientes/${clienteId}/destinatarios/${destinatarioId}/medidas`,
    payload
  );
};
