import { AxiosError } from "axios";

interface ProblemDetails {
  detail?: string;
  title?: string;
  message?: string;
  errors?: Record<string, string[]>;
}

export const getApiErrorMessage = (
  error: unknown,
  fallback = "Ocurrió un error inesperado. Verifica los datos e intenta nuevamente."
): string => {
  const axiosErr = error as AxiosError<ProblemDetails>;
  const data = axiosErr?.response?.data;

  if (data?.errors) {
    const firstKey = Object.keys(data.errors)[0];
    if (firstKey && data.errors[firstKey]?.length) {
      return data.errors[firstKey][0];
    }
  }

  return data?.detail || data?.message || data?.title || fallback;
};
