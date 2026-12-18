import { z } from "zod";

export const omitirTareaSchema = z.object({
  motivo: z
    .string()
    .trim()
    .min(3, "Indica el motivo para omitir la actividad (mínimo 3 caracteres).")
    .max(400, "El motivo no puede superar 400 caracteres."),
});

export const corregirSesionSchema = z
  .object({
    nuevoInicio: z.string().min(1, "La hora de inicio es obligatoria."),
    nuevoFin: z.string().min(1, "La hora de finalización es obligatoria."),
    motivo: z
      .string()
      .trim()
      .min(3, "Indica el motivo de la corrección (mínimo 3 caracteres).")
      .max(400, "El motivo no puede superar 400 caracteres."),
  })
  .refine(
    (data) => new Date(data.nuevoFin).getTime() > new Date(data.nuevoInicio).getTime(),
    {
      message: "La hora final debe ser posterior a la hora inicial.",
      path: ["nuevoFin"],
    }
  );
