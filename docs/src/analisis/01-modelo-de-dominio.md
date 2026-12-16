# 01. Modelo de dominio

## 3.1 Lenguaje ubicuo

| Concepto | Definición |
| --- | --- |
| Cliente | Persona que solicita o contrata el trabajo |
| Destinatario | Persona que utilizará la prenda |
| TipoPrenda | Categoría o diseño base de prenda |
| Cotización | Propuesta comercial previa a la aceptación |
| Pedido | Compromiso comercial confirmado |
| PrendaPedido | Unidad individual de trabajo dentro de un pedido |
| TomaMedidas | Registro de mediciones asociado a una prenda |
| Anticipo | Primer pago o pago inicial |
| Liquidación | Pago que completa el saldo pendiente |
| TareaProduccion | Actividad concreta que debe ejecutarse sobre una prenda |
| SesionTrabajo | Intervalo real de trabajo dentro de una tarea |
| PlanProduccion | Plan de capacidad para un período semanal |
| BloquePlanificado | Tiempo reservado para una tarea en una fecha |
| Entrega | Registro de entrega completa del pedido |

## 3.2 Contextos funcionales

1.  **Clientes:** identidad y contacto del cliente y destinatarios.
2.  **Catálogo:** tipos de prenda, campos de medidas y precios base.
3.  **Comercial:** cotizaciones, pedidos y precios acordados.
4.  **Medidas:** captura y conservación de mediciones históricas.
5.  **Pagos:** movimientos financieros asociados al pedido.
6.  **Materiales:** compras y asignación de costos.
7.  **Producción:** actividades, tareas, dependencias y sesiones.
8.  **Planificación:** capacidad, planes semanales y bloques.
9.  **Entrega:** validación y registro de entrega.
10. **Notificaciones:** eventos y comunicaciones al cliente.

## 3.3 Entidades principales

### Cliente

-   `Id`
-   `Nombre`
-   `Telefono`
-   `Correo` (opcional)
-   `Notas` (opcional)
-   `FechaRegistro`
-   `Activo`

### Destinatario

-   `Id`
-   `ClienteRelacionadoId` (opcional)
-   `Nombre`
-   `FechaNacimiento` (opcional; evitar recopilarla si no es necesaria)
-   `Notas` (opcional)

No se debe obligar a que cada destinatario sea un cliente ni que tenga
una cuenta de acceso.

### TipoPrenda

-   `Id`
-   `Codigo`
-   `Nombre`
-   `Genero` (`Hombre`, `Mujer`, `Unisex`)
-   `PrecioBase`
-   `EsquemaMedidas` (JSONB)
-   `Activo`

### Cotizacion

-   `Id`
-   `Correlativo`
-   `ClienteId`
-   `FechaCreacion`
-   `FechaVencimiento`
-   `Estado`
-   `Subtotal`
-   `Total`
-   `Version`

### DetalleCotizacion

-   `Id`
-   `CotizacionId`
-   `TipoPrendaId`
-   `DestinatarioId` o datos de destinatario capturados según política
-   `PrecioBaseSnapshot`
-   `DescripcionDiseno`
-   `PrecioFinal`
-   `DatosMedidas` (si se capturan antes de confirmar)

### Pedido

-   `Id`
-   `Correlativo`
-   `ClienteId`
-   `CotizacionOrigenId` (opcional)
-   `FechaCreacion`
-   `FechaPrometida`
-   `EstadoComercial`
-   `Subtotal`
-   `Total`
-   `Observaciones`

### PrendaPedido

-   `Id`
-   `PedidoId`
-   `TipoPrendaId`
-   `DestinatarioId`
-   `PrecioBaseSnapshot`
-   `AjustesPrecioSnapshot`
-   `CostoMaterialesSnapshot` o referencia a asignaciones
-   `PrecioFinal`
-   `DatosMedidasSnapshot` (JSONB)
-   `PuntosComplejidad`
-   `EstadoProduccion`

### Pago

-   `Id`
-   `PedidoId`
-   `Fecha`
-   `Monto`
-   `Metodo`
-   `Estado`
-   `Referencia`
-   `RegistradoPor`

### TomaMedidas

-   `Id`
-   `PrendaPedidoId`
-   `Fecha`
-   `Lugar`
-   `Medidas` (JSONB)
-   `TomadoPor`
-   `Observaciones`

### ActividadProduccion

-   `Id`
-   `Codigo`
-   `Nombre`
-   `Orden`
-   `PuntosBase`
-   `MinutosEstimadosBase`
-   `EsObligatoria`
-   `Activa`

### TareaProduccion

-   `Id`
-   `PrendaPedidoId`
-   `ActividadProduccionId`
-   `NumeroCiclo`
-   `PuntosEstimadosSnapshot`
-   `MinutosEstimadosSnapshot`
-   `Estado`
-   `FechaInicio`
-   `FechaFinalizacion`

### DependenciaTarea

-   `Id`
-   `TareaId`
-   `TareaPredecesoraId`

### SesionTrabajo

-   `Id`
-   `TareaProduccionId`
-   `Inicio`
-   `Fin`
-   `MinutosEfectivos`
-   `OrigenRegistro`
-   `MotivoCorreccion`
-   `RegistradoPor`

### PlanProduccion

-   `Id`
-   `FechaInicio`
-   `FechaFin`
-   `CapacidadPuntos`
-   `MetaPrendasTerminadas`
-   `PuntosPlanificados`
-   `PuntosEjecutados`
-   `Estado`

### PlanPrenda

-   `Id`
-   `PlanProduccionId`
-   `PrendaPedidoId`
-   `PuntosAsignados`
-   `Prioridad`

### BloquePlanificado

-   `Id`
-   `PlanProduccionId`
-   `TareaProduccionId`
-   `Fecha`
-   `MinutosPlanificados`
-   `Estado`

## 3.4 Relaciones principales

-   Un `Cliente` puede tener muchos `Pedidos` y `Cotizaciones`.
-   Un `Pedido` contiene una o varias `PrendaPedido`.
-   Una `PrendaPedido` tiene un destinatario y un tipo de prenda.
-   Una `PrendaPedido` conserva una instantánea de medidas.
-   Una `PrendaPedido` tiene varias `TareaProduccion`.
-   Una `TareaProduccion` tiene muchas `SesionTrabajo`.
-   Una tarea puede depender de otra mediante `DependenciaTarea`.
-   Un `PlanProduccion` agrupa muchas `PlanPrenda` y
    `BloquePlanificado`.
-   Un `Pedido` tiene muchos `Pago` y una entrega completa.

## 3.5 Límites de agregados sugeridos

### Pedido como agregado comercial

Controla sus prendas, totales, compromisos comerciales y reglas de
confirmación. No debería cargar todas las sesiones de producción para
una actualización comercial.

### TareaProduccion como agregado de ejecución

Controla sus sesiones y transición de estado. La regla de una sesión
activa por tarea debe reforzarse también en PostgreSQL.

### PlanProduccion como agregado de planificación

Controla el período, capacidad, asignaciones y confirmación del plan.
Evitar que la modificación de un plan altere los registros reales de
trabajo.

### Pago como registro inmutable

Los pagos confirmados no se eliminan ni se editan silenciosamente. Las
correcciones se registran mediante anulación o reversión auditada.

## 3.6 Datos históricos y snapshots

Los siguientes valores deben conservarse como snapshots: - Precio base y
ajustes acordados. - Descripción del diseño aceptado. - Medidas de la
prenda. - Puntos y minutos estimados al crear la tarea. - Costo y cargo
de materiales acordados.

Cambiar el catálogo o los parámetros futuros no debe modificar acuerdos
anteriores.

## 3.7 Diagrama conceptual

``` mermaid
erDiagram
    CLIENTE ||--o{ COTIZACION : solicita
    CLIENTE ||--o{ PEDIDO : contrata
    COTIZACION ||--o{ DETALLE_COTIZACION : contiene
    PEDIDO ||--|{ PRENDA_PEDIDO : contiene
    DESTINATARIO ||--o{ PRENDA_PEDIDO : usa
    TIPO_PRENDA ||--o{ PRENDA_PEDIDO : clasifica
    PRENDA_PEDIDO ||--o{ TAREA_PRODUCCION : requiere
    TAREA_PRODUCCION ||--o{ SESION_TRABAJO : registra
    TAREA_PRODUCCION ||--o{ DEPENDENCIA_TAREA : depende
    PEDIDO ||--o{ PAGO : recibe
    PEDIDO ||--o| ENTREGA : culmina
    PLAN_PRODUCCION ||--o{ PLAN_PRENDA : agrupa
    PRENDA_PEDIDO ||--o{ PLAN_PRENDA : programa
    PLAN_PRODUCCION ||--o{ BLOQUE_PLANIFICADO : contiene
    TAREA_PRODUCCION ||--o{ BLOQUE_PLANIFICADO : reserva
```

El diagrama es conceptual. Las cardinalidades y tablas finales deben
ajustarse al diseño transaccional elegido.
