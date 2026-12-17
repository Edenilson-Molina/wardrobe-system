import { z } from "zod";

export const registrarPagoSchema = z.object({
  monto: z.number().positive("El monto debe ser mayor a cero."),
  tipo: z.enum(["Anticipo", "Abono", "Liquidacion"]),
  metodo: z.enum(["Efectivo", "Transferencia", "Tarjeta", "Otro"]),
  referencia: z
    .string()
    .max(100, "La referencia no puede superar 100 caracteres.")
    .optional(),
  observaciones: z
    .string()
    .max(400, "Las observaciones no pueden superar 400 caracteres.")
    .optional(),
});

export const anularPagoSchema = z.object({
  motivo: z
    .string()
    .trim()
    .min(3, "Indica el motivo de la anulación (mínimo 3 caracteres).")
    .max(400, "El motivo no puede superar 400 caracteres."),
});

export const registrarCompraMaterialSchema = z.object({
  proveedor: z
    .string()
    .trim()
    .min(1, "El proveedor es obligatorio.")
    .max(150, "El proveedor no puede superar 150 caracteres."),
  numeroComprobante: z
    .string()
    .max(80, "El comprobante no puede superar 80 caracteres.")
    .optional(),
  observaciones: z
    .string()
    .max(500, "Las observaciones no pueden superar 500 caracteres.")
    .optional(),
  detalles: z
    .array(
      z.object({
        nombreMaterial: z
          .string()
          .trim()
          .min(1, "El nombre del material es obligatorio.")
          .max(150, "Máximo 150 caracteres."),
        unidad: z
          .string()
          .trim()
          .min(1, "La unidad es obligatoria.")
          .max(30, "Máximo 30 caracteres."),
        cantidad: z.number().positive("La cantidad debe ser mayor a cero."),
        costoUnitarioReal: z
          .number()
          .min(0, "El costo unitario no puede ser negativo."),
      })
    )
    .min(1, "Agrega al menos un material a la compra."),
});

export const asignarMaterialPrendaSchema = z.object({
  compraMaterialDetalleId: z
    .string()
    .min(1, "Selecciona un material disponible."),
  pedidoPrendaId: z.string().min(1, "Selecciona una prenda del pedido."),
  cantidadAsignada: z.number().positive("La cantidad debe ser mayor a cero."),
  cargoCliente: z
    .number()
    .min(0, "El cargo al cliente no puede ser negativo."),
  notas: z
    .string()
    .max(400, "Las notas no pueden superar 400 caracteres.")
    .optional(),
});
