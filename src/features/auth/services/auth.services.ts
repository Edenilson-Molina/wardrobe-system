import network from "../../../services/network.services";
import { LoginRequest, LoginResponse } from "@/types/auth.interface";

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
