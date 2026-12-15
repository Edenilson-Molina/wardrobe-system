# Información del flujo

Owner: Elmer Edenilson Rosales Molina

Este documento resume el lenguaje ubicuo, el flujo operativo y las
reglas base de **Wardrobe**, alineados con
[02-procesos-y-reglas-de-negocio.md](./analisis/02-procesos-y-reglas-de-negocio.md),
[03-produccion-y-planificacion.md](./analisis/03-produccion-y-planificacion.md)
y las decisiones confirmadas en
[06-decisiones-y-pendientes.md](./analisis/06-decisiones-y-pendientes.md).

## 1. Diccionario del sistema

-   **Cliente:** persona que contrata, aprueba la cotización y
    gestiona los pagos del pedido.
-   **Destinatario:** persona que usará la prenda. Puede ser el mismo
    cliente o alguien distinto (ej. menores o familiares), sin requerir
    cuenta de usuario.
-   **Cotización:** propuesta económica y de entrega previa al pedido
    confirmado; puede contener una o múltiples prendas y versiones.
-   **Pedido:** transacción comercial confirmada que agrupa una o
    múltiples prendas, pagos y fecha prometida de entrega.
-   **Prenda:** artículo individual dentro de una cotización o pedido
    (ej. pantalón o camisa), con destinatario, precio acordado, medidas
    históricas y avance de producción independiente.
-   **Correlativo:** identificador visual y único del pedido para el
    taller (ej. `PED-2026-001`), independiente del `UUID` técnico.
-   **Anticipo:** pago inicial acordado al confirmar un pedido. Su valor
    se negocia y autoriza manualmente, con opción de habilitar pedidos
    sin anticipo para clientes autorizados (`DEC-21`).
-   **Liquidación:** pago del saldo restante, obligatorio antes de
    entregar el pedido completo.
-   **Sesión de trabajo:** intervalo de tiempo registrado sobre una
    actividad de producción (inicio, pausa, reanudación y cierre), con
    posibilidad de corrección manual auditada (`DEC-13`, `DEC-14`).

---

## 2. Flujo comercial y flujo productivo

Wardrobe separa el **estado comercial del pedido** del **avance
productivo de cada prenda**.

### Ciclo comercial del pedido

1.  **Cotización (`BORRADOR` → `ENVIADA` → `ACEPTADA` / `RECHAZADA` /
    `VENCIDA`):** se registran prendas, destinatarios, medidas
    iniciales, ajustes de precio y materiales.
2.  **Pedido (`PENDIENTE_CONFIRMACION` → `CONFIRMADO` → `EN_PRODUCCION`
    → `PARCIALMENTE_TERMINADO` → `LISTO_PARA_ENTREGA` → `ENTREGADO`):**
    al aceptar la cotización se convierte en pedido conservando los
    precios acordados y generando su correlativo.

### Flujo fijo de producción por prenda (`DEC-17`, `DEC-18`)

Cada prenda habilitada genera tareas en orden fijo:

1.  **Corte**
2.  **Costura**
3.  **Prueba**
4.  **Ajustes** *(ciclo iterativo; la validación puede realizarse dentro
    del mismo ciclo de ajuste, `DEC-20`)*
5.  **Revisión final**

> **Política de omisión (`DEC-19`):** cualquier actividad del flujo fijo
> que no aplique a una prenda puede omitirse registrando una
> justificación por un usuario con permiso.
>
> **Regla de entrega:** en el MVP la entrega es completa y conjunta
> (`DEC-08`); el sistema bloquea pasar a `ENTREGADO` si existe saldo
> pendiente o si alguna prenda del pedido no está terminada.

---

## 3. Catálogo inicial de medidas (`DEC-26`)

El catálogo inicial del MVP se acota a prendas de hombre con medidas
convencionales en centímetros (almacenadas en `JSONB` como instantánea
histórica) y **sin actividades especiales**:

| Tipo de prenda | Mano de obra base | Llaves requeridas en JSONB (cm) |
| --- | --- | --- |
| **Pantalón (hombre)** | \$10.00 | `cintura`, `cadera`, `tiro`, `largo_pierna`, `ruedo` |
| **Camisa (hombre)** | \$7.00 | `cuello`, `pecho`, `cintura`, `hombros`, `largo_manga`, `largo_total`, `sisa` |

> **Nota técnica:** si falta una llave requerida por el esquema vigente
> del tipo de prenda, la capa de aplicación debe rechazar la operación
> con un error `HTTP 400 Bad Request` indicando el campo faltante. Otros
> tipos de prenda (saco/blazer, prendas de mujer) quedan para expansión
> posterior del catálogo.

---

## 4. Reglas de negocio centrales

1.  **Instantánea de precios históricos:** al convertir una cotización o
    confirmar un pedido, el precio acordado se copia al pedido. Cambios
    futuros en el catálogo no recalcularán pedidos existentes.
2.  **Fecha mínima de entrega (`DEC-22`):** se mantiene un margen mínimo
    de **3 días hábiles** respecto a la fecha de creación. Los días
    feriados se cuentan normalmente salvo que se configuren como no
    laborables en el calendario del taller.
3.  **Anticipo negociado (`DEC-21`):** el anticipo se acuerda y autoriza
    manualmente; los clientes autorizados por un usuario con permiso
    pueden iniciar producción sin anticipo previo.
4.  **Materiales (`DEC-23`):** al cliente se le muestra únicamente el
    total de los costos de materiales cargados, conservando en el taller
    el costo real y el margen configurable por separado.
5.  **Permisos granulares (`DEC-24`):** operaciones sensibles (cambiar
    precios, anular pagos, corregir tiempos, omitir actividades,
    exonerar anticipos, confirmar planes y registrar entregas) requieren
    permisos explícitos asignados al rol del usuario.
