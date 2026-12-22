import network from "../../../services/network.services";
import {
  AuthenticatedUserResponse,
  LoginRequest,
  LoginResponse,
} from "@/types/auth.interface";

export const loginService = async (payload: LoginRequest) => {
  try {
    return await network.post<LoginResponse>("/auth/login", payload);
  } catch (error) {
    console.error("Error en loginService:", error);
    throw error;
  }
};

export const logoutService = async () => {
  return await network.post("/auth/logout");
};

export const updateMyProfileService = (payload: {
  name: string;
  lastName: string;
  email: string;
  userName: string;
}) => network.put<AuthenticatedUserResponse>("/auth/me", payload);

export const changeMyPasswordService = (payload: {
  currentPassword: string;
  newPassword: string;
}) => network.patch<void>("/auth/me/password", payload);
