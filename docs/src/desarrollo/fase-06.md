# Fase 6 — Planificación semanal, capacidad y ajustes manuales

**Objetivo:** dotar al taller de una planificación semanal asistida que permita configurar la capacidad operativa (puntos por complejidad, disponibilidad por actividad y día de la semana, días no laborables opcionales), generar una propuesta determinista de plan semanal en borrador, ajustarla manualmente (mover bloques o reasignar prioridades), confirmarla y comparar lo planificado frente a lo ejecutado.

**Requerimientos y decisiones cubiertos:** `DEC-11`, `DEC-12`, `DEC-15`, `DEC-16`, `DEC-22`, `DEC-24`, `DEC-25`, `PEND-04`, `PEND-07`, `RNF-02`.

---

## 1. Reglas de negocio clave

- **Capacidad semanal y puntos (`DEC-11`, `DEC-12`, `DEC-25`):** cada nivel de complejidad (`Basica`, `Media`, `Alta`) tiene una equivalencia configurable en puntos y minutos estimados iniciales. La meta de prendas terminadas y la capacidad semanal en puntos se distinguen explícitamente y pueden calibrarse según la operación real.
- **Disponibilidad por actividad y día (`DEC-15`, `PEND-04`):** el taller configura qué días de la semana están habilitados para cada actividad (`Corte`, `Costura`, `Prueba`, `Ajustes`, `RevisionFinal`) y los minutos disponibles por jornada.
- **Propuesta determinista en borrador (`DEC-16`):** el generador toma prendas habilitadas (`EnProduccion`) y sus tareas disponibles/desbloqueables, ordenándolas por fecha prometida más próxima, antigüedad del pedido y dependencias, respetando la disponibilidad por actividad y la capacidad semanal sin excederla silenciosamente.
- **Intención vs. ejecución:** un `BloquePlanificado` representa intención de trabajo; una `SesionTrabajo` representa ejecución real. Los bloques no modifican ni sobrescriben sesiones reales ya registradas.
- **Ajuste manual y confirmación (`DEC-16`, `DEC-24`):** mientras el plan está en estado `Borrador`, el responsable puede reordenar prioridades, ajustar minutos/fechas de bloques o agregar/quitar prendas; confirmar o cerrar el plan requiere permiso de planificación (`PLANES_CONFIRMAR` / rol autorizado).
- **Métricas plan vs. ejecución:** comparación semanal de puntos planificados vs. ejecutados, minutos estimados vs. efectivos, prendas meta vs. terminadas y trabajo en proceso (WIP).

---

## 2. Trabajo técnico

### 2.1 Dominio (`Wardrobe.Core`)

-   [x] Crear enumeraciones `EstadoPlanProduccion` (`Borrador`, `Confirmado`, `Cerrado`) y `EstadoBloquePlanificado` (`Pendiente`, `EnCurso`, `Completado`, `Reprogramado`, `Cancelado`).
-   [x] Crear entidades de configuración: `ConfiguracionCapacidad` (puntos por complejidad, minutos estimados base, meta semanal de prendas y capacidad semanal de puntos) y `DisponibilidadEtapa` (actividad, día de semana, minutos disponibles, activa).
-   [x] Crear entidades de planificación: `PlanProduccion` (semana inicio/fin, capacidad de puntos, meta de prendas, estado, notas), `PlanPrenda` (relación plan-prenda, puntos snapshot, prioridad) y `BloquePlanificado` (plan, tarea, fecha, minutos planificados, estado).
-   [x] Definir interfaz de repositorio (`IPlanificacionRepository`).

### 2.2 Infraestructura y Migraciones (`Wardrobe.Infrastructure`)

-   [x] Agregar `DbSet` y configuraciones Fluent API para `ConfiguracionesCapacidad`, `DisponibilidadesEtapa`, `PlanesProduccion`, `PlanPrendas` y `BloquesPlanificados`.
-   [x] Implementar repositorio (`PlanificacionRepository`) e inicializador idempotente (`PlanificacionSeeder`) con disponibilidad base por actividad y puntos iniciales por complejidad.
-   [x] Generar migración `Fase6PlanificacionSemanal` (aplicada automáticamente al reiniciar `wardrobe-api`).

### 2.3 Aplicación y API (`Wardrobe.Application` y `Wardrobe.API`)

-   [x] Implementar DTOs (`Dtos/Planificacion/`), validadores `FluentValidation` y servicio `IPlanificacionService` / `PlanificacionService` (configuración, generación de propuesta en borrador, ajuste manual de bloques/prendas, confirmación, cierre y métricas plan vs. ejecución).
-   [x] Exponer `PlanificacionController` (`/api/planificacion`) con endpoints para configuración, listado/detalle de planes semanales, generación automática en borrador, edición manual de bloques, confirmación/cierre y resumen de métricas.

### 2.4 Frontend (`wardrobe-react/`)

-   [x] Crear módulo `src/features/planificacion/` (tipos, servicios, esquemas Zod y componentes con `shadcn/ui`).
-   [x] Implementar `PlanificacionPage` (`/planificacion`) con:
    -   Vista de **Plan semanal** (selector de semana, generación de propuesta en borrador, bloques por día/etapa, ajuste manual y confirmación).
    -   Panel/modal de **Configuración de capacidad y días por actividad** (puntos por complejidad y minutos disponibles por día).
    -   Tarjetas de **Métricas plan vs. ejecución** (puntos planificados vs. ejecutados, minutos estimados vs. reales y prendas terminadas).
-   [x] Integrar acceso directo desde la navegación lateral (`SideBarComponent`) y enlace contextual desde `ProduccionKanbanPage`.

---

## 3. Salida y criterio de cierre

1.  Migración `Fase6PlanificacionSemanal` aplicada en PostgreSQL y configuración base inicializada.
2.  Generación de plan semanal en borrador respetando días configurados por actividad, fecha prometida y capacidad.
3.  Ajuste manual de bloques, confirmación del plan y cálculo de métricas plan vs. ejecución verificados.
4.  Interfaz `/planificacion` responsiva verificada con `npm run build` (`tsc -b && vite build`).
