import { z } from "zod";

const baseUsuarioFields = {
  name: z
    .string()
    .trim()
    .min(1, "El nombre es obligatorio.")
    .max(150, "Máximo 150 caracteres."),
  lastName: z
    .string()
    .trim()
    .min(1, "El apellido es obligatorio.")
    .max(150, "Máximo 150 caracteres."),
  email: z
    .string()
    .trim()
    .min(1, "El correo es obligatorio.")
    .email("Ingresa un correo electrónico válido.")
    .max(150, "Máximo 150 caracteres."),
  userName: z
    .string()
    .trim()
    .min(3, "El usuario debe tener al menos 3 caracteres.")
    .max(150, "Máximo 150 caracteres.")
    .regex(
      /^[a-zA-Z0-9._-]+$/,
      "Solo se permiten letras, números, punto, guion o guion bajo."
    ),
  roles: z
    .array(z.string())
    .min(1, "Selecciona al menos un rol para el usuario."),
  activo: z.boolean(),
};

export const crearUsuarioSchema = z.object({
  ...baseUsuarioFields,
  password: z
    .string()
    .min(6, "La contraseña debe tener al menos 6 caracteres."),
});

export const actualizarUsuarioSchema = z.object(baseUsuarioFields);

export const cambiarPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(6, "La nueva contraseña debe tener al menos 6 caracteres."),
    confirmPassword: z.string().min(1, "Confirma la nueva contraseña."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Las contraseñas no coinciden.",
    path: ["confirmPassword"],
  });

export type CrearUsuarioFormValues = z.infer<typeof crearUsuarioSchema>;
export type ActualizarUsuarioFormValues = z.infer<typeof actualizarUsuarioSchema>;
export type CambiarPasswordFormValues = z.infer<typeof cambiarPasswordSchema>;
