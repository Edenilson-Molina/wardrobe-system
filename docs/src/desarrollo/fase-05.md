# Fase 5 — Producción operativa y tablero Kanban de taller

**Objetivo:** habilitar la ejecución diaria del taller sobre pedidos en producción mediante la generación idempotente de tareas según el flujo fijo (`Corte` → `Costura` → `Prueba` → `Ajustes` → `Revisión final`), control de dependencias secuenciales, registro de sesiones de trabajo (inicio, pausa, cierre y corrección auditada), ciclos iterativos de ajustes, omisión justificada de actividades y un **tablero Kanban operativo por etapa** para gestionar las prendas en tiempo real.

**Requerimientos y decisiones cubiertos:** `RF-PRO-01`..`RF-PRO-08`, `RNF-02`, `RNF-05`, `DEC-13`, `DEC-14`, `DEC-17`, `DEC-18`, `DEC-19`, `DEC-20`, `DEC-24`.

---

## 1. Reglas de negocio clave

- **Generación idempotente de flujo fijo (`RF-PRO-01`, `RF-PRO-02`, `DEC-17`, `DEC-18`):** al habilitar un pedido a producción, cada prenda genera sus 5 tareas base en orden secuencial (`Corte`, `Costura`, `Prueba`, `Ajustes`, `RevisionFinal`) en ciclo `1` sin duplicar tareas si el proceso se reintenta.
- **Dependencias secuenciales (`RF-PRO-03`):** `Corte` inicia en estado `Disponible` y el resto en `Bloqueada`. Solo al `Completar` u `Omitir` (`NoRequerida`) una tarea se desbloquea la siguiente etapa.
- **Sesiones de trabajo (`RF-PRO-05`, `RF-PRO-06`, `DEC-13`):** una tarea puede tener múltiples sesiones (`Inicio`, `Fin`, `MinutosEfectivos`), pero nunca más de una sesión abierta simultáneamente. Al iniciar sesión la tarea pasa a `EnProgreso`; al pausarla pasa a `Pausada`; no se puede completar una tarea con sesión abierta.
- **Corrección auditada de tiempos (`RF-PRO-07`, `DEC-14`, `DEC-24`):** cualquier ajuste manual sobre una sesión registrada exige motivo obligatorio, conserva el origen (`Automatico`, `Manual`, `Corregido`) y requiere permiso `TIEMPOS_CORREGIR`.
- **Ciclos iterativos de ajustes (`RF-PRO-04`, `DEC-20`):** desde `Prueba` o `Ajustes` puede abrirse un nuevo ciclo de ajuste (`Ciclo + 1`) manteniendo intacto el historial de tareas y sesiones previas.
- **Omisión justificada (`DEC-19`, `DEC-24`):** cualquier actividad no aplicable puede marcarse como `NoRequerida` registrando motivo y usuario con permiso `ACTIVIDADES_OMITIR`.
- **Tablero Kanban operativo (`RF-PRO-08`):** organiza las prendas en producción por su etapa activa (`Corte`, `Costura`, `Prueba`, `Ajustes`, `Revisión final` y `Terminado`), permitiendo operar sesiones y avanzar etapas respetando las dependencias del flujo fijo.

---

## 2. Trabajo técnico

### 2.1 Dominio (`Wardrobe.Core`)

-   [x] Crear enumeraciones `ActividadProduccion`, `EstadoTareaProduccion` y `OrigenRegistroTiempo`.
-   [x] Crear entidades `TareaProduccion` (por `PedidoPrendaId`, actividad, ciclo, orden, estado, motivo de omisión, tarea predecesora opcional) y `SesionTrabajo` (inicio, fin, minutos efectivos, origen, motivo de corrección, usuario).
-   [x] Actualizar `PedidoPrenda` y `Pedido` para derivar/actualizar el avance agregado (`Pendiente` → `EnProduccion` → `Terminada` / `Terminado`).
-   [x] Definir interfaz `ITareaProduccionRepository`.

### 2.2 Infraestructura y Migraciones (`Wardrobe.Infrastructure`)

-   [x] Agregar `DbSet` y configuraciones Fluent API para `TareasProduccion` y `SesionesTrabajo` (índice único compuesto por prenda/actividad/ciclo e índice parcial para sesión activa única por tarea).
-   [x] Implementar `TareaProduccionRepository` con consultas optimizadas para el tablero Kanban y detalle de pedido.
-   [x] Generar y aplicar migración de EF Core (`Fase5ProduccionOperativa`). *(Se aplica automáticamente al reconstruir/reiniciar el contenedor `wardrobe-api`).*

### 2.3 Aplicación y API (`Wardrobe.Application` y `Wardrobe.API`)

-   [x] Implementar DTOs (`Dtos/Produccion/`), validadores `FluentValidation` y servicio `IProduccionService` / `ProduccionService`.
-   [x] Integrar generación idempotente de tareas al ejecutar `PedidoService.HabilitarProduccionAsync`.
-   [x] Exponer `ProduccionController` (`/api/produccion`) con:
    -   Consulta del tablero Kanban operativo (`GET /api/produccion/tablero`) y tareas por pedido (`GET /api/pedidos/{pedidoId}/tareas`).
    -   Iniciar, pausar/cerrar y corregir sesiones de trabajo (`POST /api/produccion/tareas/{tareaId}/sesiones/iniciar`, `POST /api/produccion/sesiones/{sesionId}/finalizar`, `PUT /api/produccion/sesiones/{sesionId}/corregir` con `TIEMPOS_CORREGIR`).
    -   Completar tarea (`POST /api/produccion/tareas/{tareaId}/completar`), omitir actividad (`POST /api/produccion/tareas/{tareaId}/omitir` con `ACTIVIDADES_OMITIR`) y abrir nuevo ciclo de ajustes (`POST /api/produccion/prendas/{prendaId}/ciclo-ajustes`).

### 2.4 Frontend móvil y escritorio (`wardrobe-react/`)

-   [x] Crear módulo `src/features/produccion/` (tipos, servicios, esquemas Zod y componentes de tarjeta Kanban, cronómetro/sesión y modales de corrección/omisión).
-   [x] Implementar `ProduccionKanbanPage` (`/produccion`) accesible desde la barra lateral y dock móvil, con columnas por etapa, filtros rápidos y acciones operativas en tarjeta.
-   [x] Integrar el seguimiento de tareas y sesiones por prenda dentro de `PedidoDetallePage` y `ProduccionPedidoDialog`.

---

## 3. Salida y criterio de cierre

1.  Migración `Fase5ProduccionOperativa` aplicada en PostgreSQL.
2.  Generación idempotente de las 5 tareas del flujo fijo al habilitar un pedido a producción verificada.
3.  Ciclo completo de sesiones (inicio, pausa, cierre, corrección auditada), omisión justificada y nuevo ciclo de ajustes verificado vía API.
4.  Tablero Kanban operativo (`/produccion`) y detalle de pedido funcionales en escritorio y móvil cumpliendo `npm run build` (`tsc -b && vite build`).
