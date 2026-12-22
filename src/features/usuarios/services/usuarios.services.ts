import network from "@/services/network.services";
import type {
  ActualizarUsuarioRequest,
  CambiarEstadoUsuarioRequest,
  CambiarPasswordUsuarioRequest,
  CrearUsuarioRequest,
  RolResumenResponse,
  UsuarioResumenResponse,
} from "../types/usuarios.interface";

export const listUsuariosService = (params?: {
  q?: string;
  activo?: boolean;
}) =>
  network.get<UsuarioResumenResponse[]>("/usuarios", {
    params: {
      ...(params?.q ? { q: params.q } : {}),
      ...(typeof params?.activo === "boolean" ? { activo: params.activo } : {}),
    },
  });

export const listRolesService = () =>
  network.get<RolResumenResponse[]>("/usuarios/roles");

export const createUsuarioService = (payload: CrearUsuarioRequest) =>
  network.post<UsuarioResumenResponse>("/usuarios", payload);

export const updateUsuarioService = (
  id: string,
  payload: ActualizarUsuarioRequest
) => network.put<UsuarioResumenResponse>(`/usuarios/${id}`, payload);

export const cambiarPasswordUsuarioService = (
  id: string,
  payload: CambiarPasswordUsuarioRequest
) => network.patch<void>(`/usuarios/${id}/password`, payload);

export const cambiarEstadoUsuarioService = (
  id: string,
  payload: CambiarEstadoUsuarioRequest
) => network.patch<UsuarioResumenResponse>(`/usuarios/${id}/estado`, payload);
