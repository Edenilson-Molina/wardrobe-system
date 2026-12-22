import { z } from "zod";

const positiveInt = (label: string) =>
  z
    .number({ message: `${label} debe ser un número válido.` })
    .int(`${label} debe ser un número entero.`)
    .min(1, `${label} debe ser mayor a 0.`);

export const capacidadSchema = z.object({
  capacidadPuntosSemanal: positiveInt("La capacidad semanal de puntos"),
  metaPrendasSemanal: positiveInt("La meta semanal de prendas"),
  puntosBasica: positiveInt("Puntos (Básica)"),
  puntosMedia: positiveInt("Puntos (Media)"),
  puntosAlta: positiveInt("Puntos (Alta)"),
  minutosBasica: positiveInt("Minutos (Básica)"),
  minutosMedia: positiveInt("Minutos (Media)"),
  minutosAlta: positiveInt("Minutos (Alta)"),
});

export type CapacidadFormValues = z.infer<typeof capacidadSchema>;

export const reprogramarBloqueSchema = z.object({
  fecha: z.string().min(1, "Selecciona una fecha dentro de la semana."),
  minutosPlanificados: positiveInt("Los minutos planificados"),
  estado: z.enum([
    "Pendiente",
    "EnCurso",
    "Completado",
    "Reprogramado",
    "Cancelado",
  ]),
  notas: z.string().trim().max(300, "Máximo 300 caracteres.").optional().or(z.literal("")),
});

export type ReprogramarBloqueFormValues = z.infer<typeof reprogramarBloqueSchema>;
