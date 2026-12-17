import { z } from "zod";

export const clienteSchema = z.object({
  nombre: z.string().trim().min(1, "El nombre del cliente es obligatorio."),
  telefono: z
    .string()
    .trim()
    .max(30, "Máximo 30 caracteres.")
    .optional()
    .or(z.literal("")),
  email: z
    .string()
    .trim()
    .email("Ingresa un correo electrónico válido.")
    .optional()
    .or(z.literal("")),
  notas: z
    .string()
    .trim()
    .max(500, "Máximo 500 caracteres.")
    .optional()
    .or(z.literal("")),
});

export type ClienteFormValues = z.infer<typeof clienteSchema>;
