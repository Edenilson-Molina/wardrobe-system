# 06. Registro de decisiones y pendientes

## 9.1 Decisiones confirmadas por el usuario

| ID | Decisión |
| --- | --- |
| DEC-01 | Wardrobe será una solución para administrar un taller de confección. |
| DEC-02 | La interfaz operativa priorizará el teléfono Android del sastre. |
| DEC-03 | Se prefiere una PWA responsive antes que una app nativa inicial. |
| DEC-04 | La arquitectura será un monolito modular con separación tipo Clean Architecture. |
| DEC-05 | La base de datos será PostgreSQL. |
| DEC-06 | Un pedido puede contener una o varias prendas. |
| DEC-07 | El estado de producción se controla por prenda. |
| DEC-08 | La entrega será conjunta y completa en el MVP. |
| DEC-09 | Los pagos se registran a nivel de pedido y pueden ser múltiples. |
| DEC-10 | El cliente contratante puede ser distinto del destinatario. |
| DEC-11 | La capacidad de salida se gestiona semanalmente. |
| DEC-12 | La complejidad se representa mediante puntos. |
| DEC-13 | El registro de tiempos es híbrido: automático y corregible. |
| DEC-14 | Una tarea puede tener múltiples sesiones de trabajo. |
| DEC-15 | El corte se organiza en días específicos configurables. |
| DEC-16 | La asignación de trabajo es híbrida: propuesta del sistema y ajuste manual. |
| DEC-17 | Las tareas siguen un flujo fijo. |
| DEC-18 | El flujo propuesto es corte, costura, prueba, ajustes y revisión final. |
| DEC-19 | Las actividades del flujo fijo que no apliquen a una prenda podrán **omitirse con justificación** (`PEND-01`). |
| DEC-20 | La validación de los ajustes puede realizarse **dentro del mismo ciclo de ajuste**, sin exigir una nueva actividad de prueba (`PEND-02`). |
| DEC-21 | El anticipo será un **valor negociado y autorizado manualmente**, permitiendo habilitar pedidos **sin anticipo para clientes autorizados** (`PEND-03`). |
| DEC-22 | La fecha mínima de entrega mantiene un margen de **3 días hábiles**; los feriados se cuentan como laborables salvo que se configuren como no laborables en el calendario (`PEND-04`). |
| DEC-23 | Al cliente se le muestra únicamente el **total de los costos de materiales**, y el margen sobre materiales es **configurable** (`PEND-05`). |
| DEC-24 | Las acciones sensibles se controlan mediante **permisos granulares asignados a los roles** de cada usuario (`PEND-06`). |
| DEC-25 | La meta de producción semanal se calibrará después de **medir la capacidad real** durante las primeras semanas (`PEND-07`). |
| DEC-26 | Catálogo inicial del MVP: **Pantalón de hombre** (\$10.00 mano de obra) y **Camisa de hombre** (\$7.00 mano de obra), con medidas convencionales y **sin actividades especiales** (`PEND-08`). |

## 9.2 Propuestas de diseño que requieren validación

-   Estados comerciales exactos del pedido.
-   Estados productivos y su derivación.
-   Estructura exacta de esquemas JSONB de medidas para Pantalón y Camisa de hombre.
-   Tratamiento de versiones de cotización.
-   Política de redondeo para asignar costos de materiales compartidos.
-   Reglas para reabrir o corregir tareas completadas.
-   Algoritmo inicial de priorización del plan semanal.

## 9.3 Decisiones prioritarias resueltas (Fase 0)

### PEND-01 — Actividades que no aplican (Resuelto -> `DEC-19`)

**Decisión:** Política **A — Omitir con justificación**.

### PEND-02 — Ciclo de ajustes (Resuelto -> `DEC-20`)

**Decisión:** La validación puede realizarse **dentro del mismo ciclo de
ajuste**, sin obligar una nueva prueba posterior.

### PEND-03 — Anticipo (Resuelto -> `DEC-21`)

**Decisión:** Será un **valor negociado y autorizado manualmente**, con
opción de **habilitar pedidos sin anticipo para clientes autorizados**.

### PEND-04 — Fecha mínima de entrega (Resuelto -> `DEC-22`)

**Decisión:** Se mantiene un margen mínimo de **3 días hábiles**. Los
feriados se cuentan normalmente a menos que se configuren explícitamente
como días no laborables en el calendario del taller.

### PEND-05 — Precio y costos (Resuelto -> `DEC-23`)

**Decisión:** Al cliente solo se le muestra el **total de los costos de
materiales**. El margen aplicado sobre los materiales será
**configurable**.

### PEND-06 — Usuarios y permisos (Resuelto -> `DEC-24`)

**Decisión:** El control de operaciones sensibles (cambiar precios,
anular pagos, corregir tiempos, omitir actividades, confirmar planes,
registrar entregas, autorizar pedidos sin anticipo) se gestionará
mediante **permisos granulares asociados a los roles** del usuario.

### PEND-07 — Meta de producción (Resuelto -> `DEC-25`)

**Decisión:** Se confirma medir la **capacidad real semanal** durante la
operación inicial antes de calibrar metas de puntos y prendas
terminadas.

### PEND-08 — Catálogo inicial (Resuelto -> `DEC-26`)

**Decisión:** El catálogo inicial del MVP incluirá únicamente prendas de
hombre con medidas convencionales y **sin actividades especiales**:

| Tipo de prenda | Género | Mano de obra base | Medidas convencionales (cm) | Actividades especiales |
| --- | --- | --- | --- | --- |
| **Pantalón** | Hombre | \$10.00 | `cintura`, `cadera`, `tiro`, `largo_pierna`, `ruedo` | Ninguna |
| **Camisa** | Hombre | \$7.00 | `cuello`, `pecho`, `cintura`, `hombros`, `largo_manga`, `largo_total`, `sisa` | Ninguna |

## 9.4 Supuestos a no convertir en hechos

-   Ejemplos de puntos (1, 2, 3, 5, 8) no son una escala validada.
-   Los minutos base son estimaciones iniciales.
-   No se conoce todavía el cuello de botella real del taller.
-   El volumen mensual informado es aproximado.
-   La integración con WhatsApp API no forma parte del MVP confirmado.
-   La propuesta de revisión final como quinta actividad debe validarse
    con el proceso real del sastre.
