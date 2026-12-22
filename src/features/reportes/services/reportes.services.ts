import network from "@/services/network.services";
import { ResumenReportesResponse } from "../types/reportes.interface";

export const getResumenReportesService = (params?: {
  desde?: string;
  hasta?: string;
}) =>
  network.get<ResumenReportesResponse>("/reportes/resumen", {
    params,
  });
