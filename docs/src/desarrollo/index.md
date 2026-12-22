# Desarrollo por fases — Wardrobe

Este directorio documenta el avance técnico de construcción de
**Wardrobe** por fases, manteniendo alineación directa con los
documentos de [Requerimientos](../requerimientos/02-requerimientos.md),
[Análisis](../analisis/07-plan-de-implementacion.md) y las decisiones
confirmadas en
[06-decisiones-y-pendientes.md](../analisis/06-decisiones-y-pendientes.md).

## Cómo interpretar estos documentos

-   **Confirmado / implementado:** componente ya presente y verificado
    en el repositorio.
-   **En curso:** fase o tarea actualmente priorizada para construcción.
-   **Pendiente:** trabajo planificado para una fase posterior.
-   Cada fase referencia los requerimientos (`RF-*`, `RNF-*`) y
    decisiones (`DEC-*`) que materializa.

---

## Diagnóstico actual del repositorio

### Backend (`backend/`)

La solución [WardrobeSystem.slnx](../../../backend/WardrobeSystem.slnx)
implementa el monolito modular con separación tipo Clean Architecture
(`DEC-04`), mapeando la capa conceptual `Domain` al proyecto
`Wardrobe.Core`:

-   **`Wardrobe.Core`:** contiene las entidades de seguridad y control
    de acceso (`Usuario`, `Rol`, `Permiso`, `UsuarioRol`, `RolPermiso`).
    Las carpetas `Common`, `Enums`, `Exceptions`, `Interfaces` y
    `ValueObjects` aún están vacías.
-   **`Wardrobe.Application`:** proyecto creado; pendiente de
    implementar casos de uso, contratos DTO, interfaces y validaciones
    en servidor (`RNF-02`).
-   **`Wardrobe.Infrastructure`:** cuenta con `WardrobeDbContext`,
    `DependencyInjection.cs` (PostgreSQL mediante Npgsql con soporte
    para `DATABASE_URL` y `DefaultConnection`, `DEC-05`) y las
    configuraciones Fluent API de las cinco entidades de seguridad. La
    carpeta `Migrations/` aún no tiene migraciones generadas.
-   **`Wardrobe.API`:** incluye `Program.cs` (Swagger, verificación de
    salud en `/health` y `UseAuthentication()`) y `HealthController`.
    Pendiente configurar autenticación, `UseAuthorization()`, manejo
    uniforme de errores de validación/negocio y endpoints de acceso.

### Frontend (`frontend/`)

-   Directorio creado, actualmente vacío. Pendiente inicializar la PWA
    responsive *mobile-first* orientada al teléfono Android del sastre
    (`DEC-02`, `DEC-03`, `RNF-01`).

### Infraestructura

-   Configurado [backend/docker-compose.yml](../../../backend/docker-compose.yml)
    con el servicio PostgreSQL (`wardrobe-postgres`) y volumen
    persistente.

---

## Mapa de fases de construcción

| Fase | Alcance | Estado | Documento |
| --- | --- | --- | --- |
| Fase 0 | Validación del proceso y cierre de reglas (`PEND-01`..`PEND-08`) | Completada | [06-decisiones-y-pendientes.md](../analisis/06-decisiones-y-pendientes.md) |
| **Fase 1** | **Fundaciones técnicas, seguridad y base móvil** | **Completada** | [fase-01.md](./fase-01.md) |
| **Fase 2** | **Clientes, destinatarios, catálogo de prendas y medidas (`JSONB`)** | **Completada** | [fase-02.md](./fase-02.md) |
| **Fase 3** | **Cotizaciones y conversión a pedido con correlativo y *snapshots*** | **Completada** | [fase-03.md](./fase-03.md) |
| **Fase 4** | **Pagos, saldo, materiales y habilitación de producción** | **Completada** | [fase-04.md](./fase-04.md) |
| **Fase 5** | **Producción operativa por prenda, flujo fijo, sesiones y tablero Kanban** | **Completada** | [fase-05.md](./fase-05.md) |
| **Fase 6** | **Planificación semanal, capacidad y ajustes manuales** | **Completada** | [fase-06.md](./fase-06.md) |
| **Fase 7** | **Entrega completa del pedido, reportes y plantillas de notificación** | **Completada** | [fase-07.md](./fase-07.md) |
| **Fase 8** | **Gestor de usuarios, roles y control de acceso** | **Completada** | [fase-08.md](./fase-08.md) |

> **Criterio de avance:** cada fase se documenta en su archivo
> `fase-0X.md` indicando los requerimientos y decisiones que cubre, las
> tareas por capa (`Wardrobe.Core`, `Wardrobe.Application`,
> `Wardrobe.Infrastructure`, `Wardrobe.API`, `frontend/`) y la salida
> verificable antes de iniciar la siguiente.
