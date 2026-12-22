# Fase 8 — Gestor de usuarios, roles y control de acceso

**Objetivo:** habilitar la administración segura de cuentas del taller (administradores, sastres, recepción y personal operativo) desde la interfaz web, respetando el modelo RBAC (`Usuario` → `UsuarioRol` → `Rol` → `RolPermiso` → `Permiso`) y manteniendo un diseño minimalista alineado con Atelier Elmer.

---

## 1. Reglas de negocio y seguridad

- **Acceso exclusivo para administradores:** toda la gestión de usuarios (`/api/usuarios` y `/usuarios`) requiere el rol `ADMINISTRADOR`.
- **Unicidad de credenciales:** `UserName` y `Email` deben ser únicos en el sistema (comparación insensible a mayúsculas/minúsculas).
- **Asignación de roles:** todo usuario debe contar con al menos un rol asignado (`ADMINISTRADOR`, `SASTRE`, `RECEPCION` u `OPERATIVO`).
- **Soft-deactivation (`Activo`):** los usuarios no se eliminan físicamente para preservar la trazabilidad histórica de pedidos, pagos y sesiones de trabajo; en su lugar se activan o desactivan (`Activo = true | false`).
- **Bloqueo en autenticación:** un usuario inactivo (`Activo == false`) no puede iniciar sesión ni renovar acceso.
- **Protección contra bloqueo administrativo:** un administrador no puede desactivarse a sí mismo ni remover el rol `ADMINISTRADOR` si es el último administrador activo del sistema.
- **Hashing seguro:** las contraseñas se almacenan únicamente mediante `IPasswordHasher<Usuario>` y nunca se devuelven en respuestas HTTP.

---

## 2. Trabajo técnico

### 2.1 Dominio (`Wardrobe.Core`)

-   [x] Agregar propiedad `Activo` (`bool`, por defecto `true`) y métodos de dominio en `Usuario` (`ActualizarPerfil`, `ActualizarPasswordHash`, `CambiarEstado`, `SincronizarRoles`).
-   [x] Ampliar `IUsuarioRepository` con consultas de listado con roles (`AsSplitQuery`), validación de unicidad, conteo de administradores activos y consulta de roles disponibles con permisos.

### 2.2 Infraestructura y Migraciones (`Wardrobe.Infrastructure`)

-   [x] Actualizar `UsuarioConfiguration` para persistir `Activo` (valor por defecto `true`).
-   [x] Generar migración `Fase8GestorUsuarios` (aplicada automáticamente al iniciar `wardrobe-api`).
-   [x] Implementar los nuevos métodos en `UsuarioRepository`.

### 2.3 Aplicación y API (`Wardrobe.Application` y `Wardrobe.API`)

-   [x] Validar `usuario.Activo` en `AuthService.LoginAsync` y `AuthService.GetCurrentUserAsync`.
-   [x] Crear DTOs (`UsuarioResumenResponse`, `RolResumenResponse`, `CrearUsuarioRequest`, `ActualizarUsuarioRequest`, `CambiarPasswordUsuarioRequest`, `CambiarEstadoUsuarioRequest`), validadores FluentValidation y `IUsuariosService` / `UsuariosService`.
-   [x] Exponer `UsuariosController` (`/api/usuarios`) protegido con `[Authorize(Roles = RolesSistema.Administrador)]`.

### 2.4 Frontend (`wardrobe-react/`)

-   [x] Implementar `AdminRoleGuard` y enlace condicional en `SideBarComponent` (`Configuración → Usuarios y roles`) para rol `ADMINISTRADOR`.
-   [x] Crear módulo `src/features/usuarios/` (`types/`, `services/`, `schemas/`, `components/`, `pages/UsuariosPage.tsx`) con componentes `shadcn/ui`, validación Zod, vista tabla en escritorio, tarjetas compactas en móvil y diálogos minimalistas para crear/editar usuario y restablecer contraseña.

---

## 3. Salida y criterio de cierre

1. Migración `Fase8GestorUsuarios` aplicada en PostgreSQL sin afectar al usuario `admin` existente (`Activo = true`).
2. Creación, edición de perfil/roles, cambio de contraseña y activación/desactivación verificados vía API y navegador.
3. Bloqueo de login para cuentas inactivas y protección del último administrador activo comprobados.
4. `npm run build` (`tsc -b && vite build`) y contenedor `wardrobe-api` operando sin errores.
