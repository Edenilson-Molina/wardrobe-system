# 02. Procesos y reglas de negocio

## 4.1 Ciclo comercial

``` mermaid
flowchart TD
    A[Consulta del cliente] --> B[Crear cotización]
    B --> C[Agregar prendas, destinatarios y medidas]
    C --> D[Calcular precio y fecha propuesta]
    D --> E[Enviar propuesta]
    E --> F{Respuesta del cliente}
    F -->|Solicita cambios| C
    F -->|Rechaza| G[Cotización rechazada]
    F -->|Acepta| H[Convertir en pedido]
    H --> I[Registrar anticipo]
    I --> J[Validar inicio de producción]
```

Una consulta no equivale a una cotización y una cotización no equivale a
un pedido confirmado. Esta separación evita que una conversación o
solicitud informal se convierta accidentalmente en compromiso de
producción.

## 4.2 Cotización

Estados sugeridos: - `BORRADOR` - `ENVIADA` - `ACEPTADA` - `RECHAZADA` -
`VENCIDA` - `CANCELADA`

Reglas: 1. Una cotización puede contener múltiples prendas. 2. Cada
detalle debe conservar precio y condiciones propuestos. 3. Si una
cotización enviada cambia, debe conservarse la versión anterior o
registrarse una nueva versión. 4. Solo una cotización aceptada puede
convertirse por el flujo normal en pedido. 5. La conversión debe copiar
los valores acordados; no recalcular con precios actuales del catálogo.

## 4.3 Pedido

El pedido representa la transacción comercial completa y puede incluir
prendas para varios destinatarios.

Correlativo: - Ejemplo ilustrativo: `PED-2026-001`. - Debe ser único y
legible. - No reemplaza el UUID de base de datos. - Su generación debe
ser segura ante registros simultáneos.

Estados comerciales propuestos: - `PENDIENTE_CONFIRMACION` -
`CONFIRMADO` - `EN_PRODUCCION` - `PARCIALMENTE_TERMINADO` -
`LISTO_PARA_ENTREGA` - `ENTREGADO` - `CANCELADO`

El estado comercial no debe confundirse con el estado productivo de cada
prenda.

## 4.4 Prendas y destinatarios

Un pedido puede contener, por ejemplo, prendas para una madre y sus dos
hijos. La madre puede ser el único cliente contratante y responsable del
pago; los hijos pueden registrarse únicamente como destinatarios.

Cada prenda conserva: - Tipo de prenda. - Destinatario. - Diseño y
especificaciones. - Medidas históricas. - Precio acordado. - Puntos de
complejidad. - Estado de producción.

## 4.5 Precios

Composición sugerida:

`Precio de prenda = precio base + ajustes de diseño + recargo de urgencia + cargo de materiales`

Los ajustes pueden ser: - Monto fijo. - Porcentaje. - Positivo o
negativo, sujeto a permisos y validaciones.

Se recomienda modelar ajustes como registros relacionados con el detalle
cotizado o la prenda del pedido, no como un conjunto rígido de columnas.

Los costos reales del taller y los importes cobrados al cliente son
conceptos diferentes y deben guardarse por separado.

## 4.6 Materiales

-   El cliente puede proporcionar la tela.
-   Si el cliente proporciona la tela, el costo de compra del taller
    para esa tela es cero.
-   Si el taller compra tela o materiales, se registra la compra y su
    costo real.
-   Una compra puede asignarse a una sola prenda o distribuirse entre
    varias.
-   Debe conservarse el costo real y el cargo comercial al cliente, que
    no necesariamente son iguales.

Entidades candidatas: - `CompraMaterial` - `DetalleCompraMaterial` -
`AsignacionMaterial`

La asignación debe evitar distribuir más cantidad o costo que lo
adquirido.

## 4.7 Urgencia

La urgencia tiene dos efectos distintos: 1. Comercial: puede generar un
recargo. 2. Operativo: modifica prioridad y fecha objetivo.

Pagar un recargo no garantiza que el taller pueda cumplir una fecha.
Antes de aceptar una urgencia debe comprobarse la capacidad disponible y
las dependencias del flujo.

## 4.8 Pagos

-   El anticipo es obligatorio antes de iniciar operaciones de
    producción.
-   Puede haber pagos adicionales antes de la liquidación final.
-   El saldo se calcula: `total del pedido - suma de pagos confirmados`.
-   La liquidación es el pago que deja el saldo en cero.
-   No se debe permitir que una reversión deje el total de pagos
    confirmado inconsistente.
-   Un pago corregido debe conservar trazabilidad.

La regla de monto mínimo del anticipo debe configurarse o definirse por
negocio. Se ha discutido un anticipo no nulo y una posible proporción,
pero el porcentaje exacto está pendiente.

## 4.9 Producción

-   La producción se administra por prenda, no únicamente por pedido.
-   La secuencia seleccionada es fija: corte, costura, prueba, ajustes y
    revisión final.
-   Las tareas tienen dependencias secuenciales.
-   Los ajustes pueden repetirse en ciclos.
-   El pedido se considera listo cuando todas sus prendas están
    terminadas.
-   Las actividades no aplicables requieren una política explícita
    pendiente de decisión.

## 4.10 Fechas

Se ha propuesto como regla inicial que la fecha estimada de entrega
tenga un margen mínimo de tres días hábiles desde la creación del
pedido. Debe confirmarse si aplica a todos los tipos de prenda y cómo se
cuentan feriados y días no laborables.

La fecha prometida es un compromiso comercial; la fecha estimada es un
cálculo operativo. No deben confundirse.

## 4.11 Entrega

La entrega se considera completa y conjunta en el MVP: - Todas las
prendas deben estar terminadas. - El saldo del pedido debe ser cero. -
Se registra fecha, usuario responsable y observaciones. - No se permite
registrar entrega si las validaciones fallan.

## 4.12 Historial y auditoría

Registrar al menos: - Usuario y fecha de cambio. - Estado anterior y
nuevo. - Motivo cuando se corrigen tiempos, pagos o decisiones
excepcionales. - Cambios de fecha prometida. - Reversiones y
anulaciones. - Omisiones justificadas de actividades, si se habilitan.
