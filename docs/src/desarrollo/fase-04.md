# Fase 4 — Pagos, saldo, materiales y habilitación de producción

**Objetivo:** implementar el control financiero operativo de los pedidos confirmados mediante el registro de anticipos y abonos con cálculo automático de saldo, anulación/reversión auditada de pagos, registro de compras y asignación de materiales por prenda (conservando costo real y cargo al cliente por separado), y validación de las condiciones para habilitar el pedido a producción.

**Requerimientos y decisiones cubiertos:** `RF-PAG-01`..`RF-PAG-04`, `RF-MAT-01`..`RF-MAT-04`, `RNF-02`, `RNF-05`, `DEC-21`, `DEC-23`, `DEC-24`.

---

## 1. Reglas de negocio clave

- **Registro de pagos e historial inmutable (`RF-PAG-01`..`03`):** los anticipos y abonos se registran con fecha, monto, tipo (`Anticipo`, `Abono`, `Liquidacion`), método de pago y referencia opcional. Los pagos confirmados no se eliminan físicamente.
- **Cálculo de saldo (`RF-PAG-02`):** el total pagado y el saldo pendiente del pedido se recalculan transaccionalmente únicamente a partir de los pagos vigentes (excluyendo los anulados/revertidos).
- **Anulación/reversión auditada (`RF-PAG-04`, `DEC-24`):** para corregir un pago ya registrado se realiza una anulación auditada que exige un motivo obligatorio, registra usuario y fecha de anulación, y requiere permiso explícito (`pagos.anular`).
- **Materiales compartidos y separación de costos (`RF-MAT-01`..`04`, `DEC-23`):** una compra de materiales (`CompraMaterial`) puede contener múltiples ítems (`CompraMaterialDetalle`) y asignarse a una o varias prendas (`AsignacionMaterial`). Se conserva el **costo real** para análisis del taller separado del **cargo al cliente** y se respeta la bandera de tela proporcionada por el cliente.
- **Habilitación de producción (`DEC-21`):** un pedido en estado `Confirmado` solo puede habilitarse hacia producción (`EnProduccion`) si cumple con tener al menos un anticipo válido registrado o si el cliente cuenta con autorización explícita (`PermitirSinAnticipo`).

---

## 2. Trabajo técnico

### 2.1 Dominio (`Wardrobe.Core`)

-   [x] Crear enumeraciones `TipoPago`, `MetodoPago`, `EstadoPago`.
-   [x] Crear entidad `Pago` heredando de `BaseEntity` (pedido, monto, tipo, método, referencia, estado, usuario registro, motivo y auditoría de anulación).
-   [x] Crear entidades `CompraMaterial`, `CompraMaterialDetalle` y `AsignacionMaterial` heredando de `BaseEntity` (proveedor, comprobante, fecha, costo real unitario/total, cantidad asignada y costo asignado a `PedidoPrenda`).
-   [x] Definir interfaces de repositorio (`IPagoRepository`, `IMaterialRepository`).

### 2.2 Infraestructura y Migraciones (`Wardrobe.Infrastructure`)

-   [x] Agregar `DbSet` y configuraciones Fluent API para `Pagos`, `ComprasMaterial`, `CompraMaterialDetalles` y `AsignacionesMaterial` (índices por `PedidoId` y fecha, precisión `numeric(12,2)`, llaves foráneas con restricción de borrado).
-   [x] Implementar `PagoRepository` y `MaterialRepository`.
-   [x] Generar y aplicar migración de EF Core (`Fase4PagosMateriales`). *(Se aplica automáticamente al reconstruir/reiniciar el contenedor `wardrobe-api`).*

### 2.3 Aplicación y API (`Wardrobe.Application` y `Wardrobe.API`)

-   [x] Implementar DTOs (`Dtos/Pagos/`, `Dtos/Materiales/`), validadores `FluentValidation` y servicios (`IPagoService`, `IMaterialService`).
-   [x] Actualizar `PedidoService` para exponer el resumen financiero actualizado (`TotalPagado`, `SaldoPendiente`, `HabilitadoProduccion`) y validar el paso de `Confirmado` a `EnProduccion`.
-   [x] Exponer `PagosController` (`/api/pedidos/{pedidoId}/pagos`) con listado, registro de pago y anulación auditada (`POST /api/pagos/{id}/anular`).
-   [x] Exponer `MaterialesController` (`/api/materiales`) con registro de compras, consulta y asignación de costos a prendas de un pedido.

### 2.4 Frontend móvil y escritorio (`wardrobe-react/`)

-   [x] Crear servicios, tipos y esquemas Zod para pagos y materiales dentro de `src/features/pedidos/`.
-   [x] Integrar en `PedidoDetallePage` y `PedidoResumenCard`:
    -   Registro de anticipo y abonos con barra de progreso de pago real.
    -   Historial de pagos con acción de anulación auditada (modal `Dialog` con motivo obligatorio).
    -   Panel/modal de compras y asignación de materiales por prenda (separando costo real vs. cargo al cliente).
    -   Acción y validación visual para habilitar el pedido a producción.

---

## 3. Salida y criterio de cierre

1.  Migración `Fase4PagosMateriales` aplicada en PostgreSQL.
2.  Registro de anticipos/abonos, recálculo automático de saldo y anulación auditada verificados vía API.
3.  Registro de compras de materiales y asignación de costos a prendas operando sin alterar el precio acordado al cliente cuando no corresponda.
4.  Validación de habilitación a producción probada tanto con anticipo como con permiso `PermitirSinAnticipo`.
5.  Flujo completo operable desde `wardrobe-react` cumpliendo `npm run build` (`tsc -b && vite build`).
