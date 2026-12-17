# 04. Modelo relacional PostgreSQL — propuesta

## 6.1 Convenciones

-   Claves primarias UUID.
-   Nombres de tablas en `snake_case`.
-   Importes en `numeric(12,2)` o precisión acordada.
-   Fechas de eventos con `timestamptz`.
-   Fechas comerciales sin hora con `date` cuando corresponda.
-   JSONB para esquemas flexibles de medidas, conservando snapshots.
-   Auditoría para operaciones críticas.

Este documento es una propuesta lógica, no un script definitivo de
migración.

## 6.2 Tablas por módulo

### Identidad y clientes

-   `usuarios`
-   `clientes`
-   `destinatarios`

### Catálogo y medidas

-   `tipos_prenda`
-   `campos_medida` (opcional si el esquema no se mantiene íntegramente
    en JSONB)
-   `tomas_medidas`

### Comercial

-   `cotizaciones`
-   `detalles_cotizacion`
-   `ajustes_precio_cotizacion`
-   `pedidos`
-   `prendas_pedido`
-   `pedido_observaciones`
-   `ajustes_precio_prenda`

### Materiales

-   `compras_material`
-   `detalles_compra_material`
-   `asignaciones_material`

### Pagos y entrega

-   `pagos`
-   `entregas`

### Producción

-   `actividades_produccion`
-   `tareas_produccion`
-   `dependencias_tarea`
-   `sesiones_trabajo`

### Planificación

-   `configuracion_taller`
-   `jornadas_taller`
-   `disponibilidad_etapa`
-   `planes_produccion`
-   `plan_prendas`
-   `bloques_planificados`

### Soporte

-   `historial_pedido`
-   `auditoria`
-   `notificaciones` (cuando se implemente integración)

## 6.3 Restricciones relevantes

### Correlativos

-   Índice `UNIQUE` para correlativo de pedido.
-   Índice `UNIQUE` para correlativo de cotización.
-   Generación segura mediante secuencia o mecanismo transaccional.

### Prendas

-   `prendas_pedido.pedido_id` FK a `pedidos`.
-   Precio acordado y snapshots no deben actualizarse por cambios del
    catálogo.
-   `puntos_complejidad >= 0`.

### Pagos

-   `monto > 0`.
-   Estado controlado por enum o constraint.
-   No borrar pagos confirmados.
-   Saldo calculado desde movimientos válidos, o mantenido como
    proyección consistente.

### Tareas

-   FK a `prendas_pedido`.
-   FK a `actividades_produccion`.
-   `numero_ciclo >= 1`.
-   `minutos_estimados >= 0`.
-   Unicidad sugerida:
    `(prenda_pedido_id, actividad_produccion_id, numero_ciclo)`.

### Dependencias

-   `tarea_id <> tarea_predecesora_id`.
-   Unicidad `(tarea_id, tarea_predecesora_id)`.
-   Validar ausencia de ciclos en servicio de dominio/aplicación; un
    CHECK convencional no basta para detectar ciclos arbitrarios.

### Sesiones

-   `fin IS NULL OR fin > inicio`.
-   Minutos efectivos no negativos.
-   Si la sesión está abierta, `fin` y `minutos_efectivos` deben ser
    NULL.
-   Si está cerrada, ambos deben tener valor.
-   Una sola sesión abierta por tarea mediante índice parcial.

``` sql
CREATE UNIQUE INDEX uq_sesion_activa_tarea
ON sesiones_trabajo (tarea_produccion_id)
WHERE fin IS NULL;
```

### Planificación

-   `fecha_fin >= fecha_inicio`.
-   Un plan semanal no debe duplicarse para el mismo período.
-   `minutos_planificados > 0`.
-   Unicidad de prenda por plan:
    `(plan_produccion_id, prenda_pedido_id)`.
-   Los bloques deben pertenecer al período del plan, salvo excepción
    explícita.

## 6.4 Índices sugeridos

``` sql
CREATE INDEX ix_pedidos_cliente_fecha
ON pedidos (cliente_id, fecha_creacion DESC);

CREATE INDEX ix_prendas_pedido_estado
ON prendas_pedido (pedido_id, estado_produccion);

CREATE INDEX ix_tareas_prenda_estado
ON tareas_produccion (prenda_pedido_id, estado);

CREATE INDEX ix_sesiones_tarea_inicio
ON sesiones_trabajo (tarea_produccion_id, inicio);

CREATE INDEX ix_bloques_fecha
ON bloques_planificados (fecha);

CREATE INDEX ix_pagos_pedido_fecha
ON pagos (pedido_id, fecha DESC);
```

## 6.5 Esquemas JSONB

Ejemplo conceptual de esquema de medidas de un tipo de prenda:

``` json
{
  "version": 1,
  "unidad": "cm",
  "campos": [
    {
      "codigo": "contorno_pecho",
      "nombre": "Contorno de pecho",
      "requerido": true,
      "tipo": "decimal"
    },
    {
      "codigo": "largo_manga",
      "nombre": "Largo de manga",
      "requerido": true,
      "tipo": "decimal"
    }
  ]
}
```

Ejemplo de snapshot de medidas:

``` json
{
  "schemaVersion": 1,
  "unidad": "cm",
  "valores": {
    "contorno_pecho": 98.5,
    "largo_manga": 61
  },
  "observaciones": "Ajuste solicitado en puño"
}
```

La aplicación debe validar el JSON contra la versión de esquema
correspondiente. No se debe depender solo de validaciones del cliente.

## 6.6 Materiales compartidos

Una compra de material puede tener varios detalles y asignaciones a
prendas. Se recomienda conservar: - Cantidad adquirida. - Unidad. -
Costo unitario real. - Cantidad asignada. - Costo asignado. - Cargo al
cliente por prenda, si aplica.

La política de redondeo y distribución de costo compartido debe
definirse para que la suma asignada coincida con el costo distribuible.

## 6.7 Auditoría y concurrencia

-   Añadir `created_at`, `created_by`, `updated_at`, `updated_by` donde
    sea útil.
-   Usar token de concurrencia o `xmin`/versión de fila según estrategia
    elegida.
-   No usar auditoría genérica como sustituto del modelo explícito de
    pagos o sesiones.
-   Las operaciones críticas deben ser transaccionales.
-   Usar restricciones de base de datos para invariantes que PostgreSQL
    pueda garantizar.

## 6.8 Nota de implementación

No crear todas las tablas al inicio sin validar cada flujo. Priorizar el
esquema mínimo que soporte clientes, cotización, pedido, prendas,
medidas, pagos y producción. Agregar planificación y materiales con
migraciones incrementales.
