# Fase 1 — Fundaciones técnicas, seguridad y base móvil

**Objetivo:** dejar operativa la base técnica de Wardrobe: persistencia
en PostgreSQL, autenticación y autorización por permisos granulares
(`RNF-04`, `DEC-24`), validación y manejo uniforme de errores en servidor
(`RNF-02`), auditoría base (`RNF-05`) y la estructura inicial de la PWA
*mobile-first* para Android (`RNF-01`, `DEC-02`, `DEC-03`).

**Requerimientos y decisiones cubiertos:** `RNF-01`, `RNF-02`, `RNF-03`,
`RNF-04`, `RNF-05`, `RNF-06`, `RNF-08`, `RNF-10`, `DEC-02`, `DEC-03`,
`DEC-04`, `DEC-05`, `DEC-24`.

---

## 1. Base ya implementada en el repositorio

-   Solución `.NET` con Clean Architecture
    ([WardrobeSystem.slnx](../../../backend/WardrobeSystem.slnx)).
-   Entidades de seguridad en `Wardrobe.Core`: `Usuario`, `Rol`,
    `Permiso`, `UsuarioRol`, `RolPermiso`.
-   `WardrobeDbContext` y configuraciones Fluent API de seguridad en
    `Wardrobe.Infrastructure`.
-   Conexión a PostgreSQL (`Npgsql`) en
    `Wardrobe.Infrastructure/DependencyInjection.cs`.
-   Documentación OpenAPI/Swagger y endpoint `/health` en
    `Wardrobe.API`.

---

## 2. Trabajo técnico pendiente

### 2.1 Infraestructura, base de datos y respaldos

-   [x] Crear `backend/docker-compose.yml` (y `backend/Dockerfile`) con
    los servicios `postgres` y `api` y volumen persistente (`DEC-05`).
-   [x] Verificar variables de entorno (`.env` /
    `appsettings.Development.json`) y manejo consistente de fechas con
    zona horaria (`RNF-08`).
-   [x] Definir `BaseEntity` e `IUnitOfWork` en `Wardrobe.Core/Common`
    para soportar operaciones transaccionales (`RNF-03`) y trazabilidad
    de usuario/fecha (`RNF-05`).
-   [x] Generar y aplicar la primera migración de EF Core
    (`InitialSecurity`) para las tablas de usuarios, roles y permisos.
-   [x] Documentar procedimiento de copia de seguridad y restauración de
    PostgreSQL (`RNF-06`) en
    [respaldo-postgresql.md](./docs/respaldo-postgresql.md).

### 2.2 Autenticación, roles y permisos granulares (`RNF-04`, `DEC-24`)

-   [x] Implementar almacenamiento seguro de contraseñas (hash) en
    `Wardrobe.Infrastructure`.
-   [x] Configurar autenticación JWT en `Wardrobe.API` y habilitar
    `app.UseAuthorization()` en `Program.cs`.
-   [x] Implementar validación de autorización por código de permiso
    (`Permiso.Code`), cubriendo desde el inicio las operaciones
    sensibles definidas en `PEND-06` / `DEC-24`:
    -   Cambiar precios acordados.
    -   Anular o revertir pagos.
    -   Corregir tiempos de sesiones de trabajo.
    -   Omitir actividades del flujo fijo con justificación
        (`DEC-19`).
    -   Autorizar pedidos sin anticipo (`DEC-21`).
    -   Confirmar planes semanales.
    -   Registrar entregas de pedidos.
-   [x] Implementar casos de uso en `Wardrobe.Application` y endpoints
    en `Wardrobe.API` para inicio de sesión y consulta del usuario
    autenticado (`POST /api/auth/login`, `GET /api/auth/me`).
-   [x] Crear inicializador idempotente de datos base con los roles
    definidos en
    [01-vision-y-alcance.md](../requerimientos/01-vision-y-alcance.md)
    (`Administrador`, `Sastre / responsable de producción`,
    `Recepción / ventas`, `Usuario operativo`), sus permisos asociados y
    un usuario administrador inicial para pruebas.

### 2.3 Contrato HTTP y manejo de errores (`RNF-02`)

-   [x] Implementar `ExceptionHandlingMiddleware` en
    `Wardrobe.API/Middlewares/` para devolver respuestas claras ante
    errores de validación (`400`), permisos insuficientes (`403`),
    recursos no encontrados (`404`) y reglas de dominio
    (`DomainException`), explicando qué condición impide la operación.
-   [x] Configurar política CORS para la aplicación web local.

### 2.4 Aplicación web PWA *mobile-first* (`wardrobe-react/`, `RNF-01`, `DEC-02`, `DEC-03`)

-   [x] Inicializar proyecto React + TypeScript con Vite en
    `wardrobe-react/` (y `docker-compose.dev.yml` para HMR).
-   [x] Configurar capacidades PWA básicas (manifiesto instalable en
    Android, iconos y diseño adaptable *mobile-first*).
-   [x] Organizar módulos por funcionalidad (`src/features/`,
    `src/components/`, `src/services/`, `src/router/`, `src/guards/`).
-   [x] Implementar vista de inicio de sesión (**Atelier Elmer**) y
    protección de rutas según usuario autenticado y permisos.

---

## 3. Salida y criterio de cierre

De acuerdo con
[07-plan-de-implementacion.md](../analisis/07-plan-de-implementacion.md),
la Fase 1 se considera cerrada cuando:

1.  `docker compose up -d` levanta PostgreSQL correctamente.
2.  `dotnet build` y la aplicación de la migración inicial sobre
    PostgreSQL finalizan sin errores.
3.  `/health` responde `Healthy`, el inicio de sesión emite un token
    válido y las rutas protegidas validan permisos por rol en el
    servidor.
4.  La aplicación en `frontend/` compila, es operable desde pantalla
    móvil Android y permite iniciar sesión contra la API local.
5.  Existe respaldo y restauración básica verificada para PostgreSQL
    (`RNF-06`).
