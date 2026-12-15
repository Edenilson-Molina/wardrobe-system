export interface AuthGuardProps {
  children: React.ReactNode;
  permissions?: string[];
}

export type AuthStatus = "authenticated" | "unauthenticated";

export interface LoginRequest {
  userNameOrEmail: string;
  password: string;
}

export interface SessionUser {
  id: string;
  name: string;
  lastName: string;
  email: string;
  userName: string;
}

export interface AuthenticatedUserResponse extends SessionUser {
  roles: string[];
  permissions: string[];
}

export interface LoginResponse {
  accessToken: string;
  expiresAt: string;
  user: AuthenticatedUserResponse;
}

export interface JwtPayload {
  sub?: string;
  unique_name?: string;
  email?: string;
  name?: string;
  exp?: number;
  roles?: string[];
  permissions?: string[];
  [key: string]: unknown;
}

export interface LoginSessionData {
  user: SessionUser | null;
  roles: string[];
  permissions: string[];
  token: string;
}

export interface AuthState {
  openSideBar: boolean;
  status: AuthStatus;
  user: SessionUser | null;
  roles: string[];
  permissions: string[];
  token: string | null;
  hydrated: boolean;
  isAuthenticated: boolean;
  hasPermission: (permission: string) => boolean;
  hasRole: (role: string) => boolean;
  setOpenSideBar: (value: boolean) => void;
  login: (session: LoginSessionData) => void;
  setSessionFromToken: (token: string) => void;
  setHydrated: (value: boolean) => void;
  logout: () => void;
  isTokenExpired: () => boolean;
}
