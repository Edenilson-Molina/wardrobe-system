# 👔 Atelier Elmer (Wardrobe System) - Workspace Principal

Sistema informático orientado a dispositivos móviles para administrar las
operaciones de **Atelier Elmer** (taller de confección): clientes,
destinatarios, cotizaciones, pedidos, prendas, medidas, pagos,
materiales, producción, planificación semanal y entrega.

> **Identidad de marca:** el nombre comercial oficial en la interfaz,
> logotipo (`public/logo.svg` y `docs/src/public/logo.svg`) y
> documentación es **Atelier Elmer**, conservando `wardrobe-*` como
> identificador técnico de los repositorios.

## Alcance del proyecto (MVP)

-   **Clientes y destinatarios:** registro centralizado, historial y
    separación entre quien contrata y quien usa la prenda.
-   **Catálogo y medidas:** tipos de prenda iniciales (pantalón y camisa
    de hombre, `DEC-26`) con esquemas de medidas en `JSONB` e historial.
-   **Cotizaciones y pedidos:** cotizaciones con múltiples prendas,
    ajustes de precio/materiales y conversión a pedido con correlativo.
-   **Pagos y entrega:** anticipo negociado o exoneración autorizada
    (`DEC-21`), abonos, saldo y entrega completa del pedido (`DEC-08`).
-   **Producción y planificación:** flujo fijo por prenda (`corte`,
    `costura`, `prueba`, `ajustes`, `revisión final`), sesiones de
    trabajo y plan semanal asistido con ajuste manual.

---

## Documentación local del proyecto

-   Índice general: [README.md](./index.md)
-   Requerimientos: [01-vision-y-alcance.md](./requerimientos/01-vision-y-alcance.md),
    [02-requerimientos.md](./requerimientos/02-requerimientos.md),
    [03-historias-de-usuario-y-criterios.md](./requerimientos/03-historias-de-usuario-y-criterios.md)
-   Análisis y diseño: [analisis/](./analisis/01-modelo-de-dominio.md)
-   Seguimiento de construcción: [desarrollo/index.md](./desarrollo/index.md)
-   Información operativa base: [informacion-del-flujo.md](./informacion-del-flujo.md)

### Referencias externas

-   Tablero Jira:
    https://wardrobe-system.atlassian.net/jira/software/projects/HU/boards/1/backlog
-   Estándares de código:
    [Refactoring: clean your code](https://refactoring.guru/es/refactoring)

---

## Arquitectura de la solución

-   **Backend (Clean Architecture, monolito modular `DEC-04`):**
    -   `Wardrobe.Core`: dominio, entidades, *value objects*,
        excepciones, interfaces y abstracciones (`BaseEntity`,
        `IUnitOfWork`).
    -   `Wardrobe.Application`: casos de uso, DTOs, mapeos y
        validadores.
    -   `Wardrobe.Infrastructure`: PostgreSQL, EF Core (`Migrations`),
        `UnitOfWork`, repositorios y servicios técnicos.
    -   `Wardrobe.API`: controladores REST, autenticación JWT,
        autorización por permisos y `ExceptionHandlingMiddleware`.
-   **Frontend (Feature-Driven, PWA *mobile-first* `DEC-02`, `DEC-03`):**
    -   React + TypeScript (Vite) optimizado para teléfono Android.
    -   Organizado por funcionalidades (`auth`, `clientes`, `catalogo`,
        `cotizaciones`, `pedidos`, `pagos`, `produccion`,
        `planificacion`).
-   **Base de datos (`DEC-05`):**
    -   PostgreSQL con integridad transaccional, migraciones EF Core y
        columnas `JSONB` para esquemas e instantáneas de medidas.

---

## Estructura actual y objetivo del repositorio

```text
clothes-system/
├── wardrobe-landing-doc/
│   └── src/
│       ├── index.md
│       ├── informacion-del-flujo.md
│       ├── workspace-principal.md
│       ├── requerimientos/
│       ├── analisis/
│       └── desarrollo/
│           ├── index.md
│           ├── fase-01.md
│           └── docs/
│               └── respaldo-postgresql.md
│
├── wardrobe-api/
│   ├── WardrobeSystem.slnx
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── .env
│   ├── Wardrobe.Core/
│   │   ├── Common/                       # BaseEntity, IUnitOfWork
│   │   ├── Entities/                     # Seguridad + entidades de negocio
│   │   ├── Security/                     # PermisosSistema, RolesSistema
│   │   ├── ValueObjects/
│   │   ├── Enums/
│   │   ├── Exceptions/
│   │   └── Interfaces/
│   ├── Wardrobe.Application/
│   │   ├── Dtos/
│   │   ├── Interfaces/
│   │   ├── Services/
│   │   └── Validators/
│   ├── Wardrobe.Infrastructure/
│   │   ├── Persistence/                  # DbContext, UnitOfWork, Configurations
│   │   ├── Security/                     # PasswordHasherService, JwtTokenService
│   │   └── Migrations/                   # Migraciones EF Core
│   └── Wardrobe.API/
│       ├── Controllers/
│       ├── Middlewares/
│       └── Security/                     # JwtAuthenticationHandler, PermisoAuthorization
│
└── wardrobe-react/                       # React + TypeScript + Vite (PWA)
```

---

## Stack de tecnologías

-   **Backend:** .NET 10 / ASP.NET Core Web API
-   **Frontend:** React + TypeScript (PWA responsive *mobile-first*)
-   **Base de datos:** PostgreSQL 16 + Entity Framework Core (Npgsql)
-   **Infraestructura:** Docker y Docker Compose (`wardrobe-api/docker-compose.yml`)
