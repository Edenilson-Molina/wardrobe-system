# Fase 2 — Clientes, destinatarios, catálogo y medidas (`JSONB`)

**Objetivo:** construir el registro centralizado de clientes y
destinatarios, el catálogo inicial de prendas con esquemas de medidas
flexibles en `JSONB` y la captura e historial de medidas tomadas en el
taller o a domicilio.

**Requerimientos y decisiones cubiertos:** `RF-CLI-01`..`RF-CLI-06`,
`RF-CAT-01`..`RF-CAT-02`, `RF-MED-01`..`RF-MED-05`, `RNF-02`, `RNF-03`,
`RNF-05`, `RNF-07`, `DEC-06`, `DEC-10`, `DEC-26`.

---

## 1. Alcance de datos inicial (`DEC-26`)

El catálogo inicial del MVP arranca con prendas de hombre, medidas
convencionales en centímetros y sin actividades especiales:

  -----------------------------------------------------------------------
  Tipo de prenda     Género   Mano de obra  Campos requeridos en `JSONB` (cm)
                              base          
  ------------------ -------- ------------- --------------------------------------
  **Pantalón**       Hombre   \$10.00       `cintura`, `cadera`, `tiro`,
                                            `largo_pierna`, `ruedo`

  **Camisa**         Hombre   \$7.00        `cuello`, `pecho`, `cintura`,
                                            `hombros`, `largo_manga`,
                                            `largo_total`, `sisa`
  -----------------------------------------------------------------------

---

## 2. Trabajo técnico pendiente

### 2.1 Dominio (`Wardrobe.Core`)

-   [x] Crear entidades `Cliente` y `Destinatario` heredando de
    `BaseEntity` (separación entre quien contrata y quien usa la
    prenda, sin exigir cuenta a destinatarios).
-   [x] Crear entidades `TipoPrenda` y `EsquemaMedida` (clasificación por
    género `GeneroPrenda`, versión del esquema, precio base decimal y
    campos requeridos en `JSONB`).
-   [x] Crear entidad/registro histórico `MedidaDestinatario` (o
    instantánea de medidas por destinatario/prenda, con unidad en cm,
    quién, cuándo y dónde se tomaron las medidas).
-   [x] Definir interfaces de repositorio (`IClienteRepository`,
    `ITipoPrendaRepository`).

### 2.2 Infraestructura y Migraciones (`Wardrobe.Infrastructure`)

-   [x] Agregar `DbSet` y configuraciones Fluent API para `Clientes`,
    `Destinatarios`, `TiposPrenda`, `EsquemasMedidas` y
    `MedidasDestinatario` (columnas `jsonb` en PostgreSQL e importes
    `numeric(12,2)`).
-   [x] Implementar repositorios con búsqueda por nombre y teléfono/datos
    de contacto.
-   [x] Generar y aplicar migración de EF Core (`Fase2ClientesCatalogo`).
-   [x] Crear inicializador idempotente del catálogo base (`Pantalón`
    \$10.00 y `Camisa` \$7.00 con sus campos requeridos).

### 2.3 Aplicación y API (`Wardrobe.Application` y `Wardrobe.API`)

-   [x] Implementar casos de uso, DTOs (`Dtos/Clientes/`,
    `Dtos/Catalogo/`) y validadores `FluentValidation`.
-   [x] Validar que la captura de medidas contenga todas las llaves
    obligatorias del `EsquemaMedida` vigente (retornando `HTTP 400` con
    detalle del campo faltante).
-   [x] Exponer `ClientesController` (`/api/clientes` con búsqueda,
    destinatarios e historial) y `CatalogoController`
    (`/api/catalogo/tipos-prenda`).

### 2.4 Frontend móvil y escritorio (`wardrobe-react/`)

-   [x] Crear módulo `src/features/clientes/` (listado con búsqueda,
    alta/edición de cliente, gestión de destinatarios y captura de
    medidas).
-   [x] Crear módulo `src/features/catalogo/` (consulta y administración
    de tipos de prenda y campos de medidas).
-   [x] Conectar rutas protegidas en `src/router/routes.ts` y enlaces en
    `SideBarComponent.tsx`.

---

## 3. Salida y criterio de cierre

1.  Migración aplicada en PostgreSQL y catálogo inicial sembrado.
2.  Registro de cliente, múltiples destinatarios y captura/validación de
    medidas `JSONB` funcionando desde `wardrobe-api` y `wardrobe-react`.
3.  Búsqueda rápida de clientes y consulta de historial de medidas
    operables desde teléfono móvil y escritorio.
