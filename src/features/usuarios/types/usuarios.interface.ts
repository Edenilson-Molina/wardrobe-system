export interface RolResumenResponse {
  id: string;
  code: string;
  name: string;
  permisos: string[];
}

export interface UsuarioResumenResponse {
  id: string;
  name: string;
  lastName: string;
  email: string;
  userName: string;
  activo: boolean;
  roles: string[];
  roleNames: string[];
}

export interface CrearUsuarioRequest {
  name: string;
  lastName: string;
  email: string;
  userName: string;
  password: string;
  roles: string[];
  activo: boolean;
}

export interface ActualizarUsuarioRequest {
  name: string;
  lastName: string;
  email: string;
  userName: string;
  roles: string[];
  activo: boolean;
}

export interface CambiarPasswordUsuarioRequest {
  newPassword: string;
}

export interface CambiarEstadoUsuarioRequest {
  activo: boolean;
}
