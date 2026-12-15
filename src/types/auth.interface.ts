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

export interface AccessClaims {
  roles: string[];
  permissions: string[];
}

export interface AuthenticatedUserResponse extends SessionUser, AccessClaims {}

export interface LoginResponse {
  accessToken: string;
  expiresAt: string;
  user: AuthenticatedUserResponse;
}

export interface JwtPayload {
  exp?: number;
  [key: string]: unknown;
}

export interface LoginSessionData extends AccessClaims {
  user: SessionUser;
  token: string;
}

export interface AuthState extends AccessClaims {
  openSideBar: boolean;
  status: AuthStatus;
  user: SessionUser | null;
  token: string | null;
  hydrated: boolean;
  isAuthenticated: boolean;
  hasPermission: (permission: string) => boolean;
  hasRole: (role: string) => boolean;
  setOpenSideBar: (value: boolean) => void;
  login: (session: LoginSessionData) => void;
  setHydrated: (value: boolean) => void;
  logout: () => void;
  isTokenExpired: () => boolean;
}
