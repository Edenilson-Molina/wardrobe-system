import { z } from "zod";

export const clienteSchema = z.object({
  nombre: z.string().trim().min(1, "El nombre del cliente es obligatorio."),
  genero: z
    .string()
    .refine(
      (val) => Boolean(val === "Hombre" || val === "Mujer"),
      "Selecciona el género."
    ),
  telefono: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || /^\d{4}-\d{4}$/.test(val),
      "Ingresa un teléfono válido de 8 dígitos (ej. 7788-9900)."
    )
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
