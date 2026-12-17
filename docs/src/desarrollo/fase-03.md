# Fase 3 — Cotizaciones y conversión a pedido con correlativo y *snapshots*

**Objetivo:** implementar el flujo comercial completo previo a producción: creación de cotizaciones multiprenda y multidestinatario, cálculo de precios con ajustes y margen configurable de materiales, cambio de estado comercial (`Borrador`, `Enviada`, `Aceptada`, `Rechazada`, `Vencida`) y conversión a pedido confirmado con correlativo legible independiente del UUID e instantáneas históricas (*snapshots*) de precios y medidas.

**Requerimientos y decisiones cubiertos:** `RF-COT-01`..`RF-COT-05`, `RF-PED-01`..`RF-PED-06`, `RF-PRE-01`..`RF-PRE-03`, `RNF-02`, `RNF-05`, `DEC-21`, `DEC-22`, `DEC-23`.

---

## 1. Reglas de negocio clave

- **Cotizaciones sin compromiso de producción (`RF-COT-01`..`04`):** permiten agregar múltiples prendas para distintos destinatarios, registrar ajustes de mano de obra (fijos o porcentuales), complejidad de diseño, materiales estimados con margen configurable y cambiar el estado comercial.
- **Conversión a pedido (`RF-COT-05`, `RF-PED-01`..`05`):** solo una cotización en estado `Aceptada` puede convertirse en pedido.
- **Correlativo legible (`RF-PED-01`):** generado automáticamente con formato `PED-YYYY-NNNN` (ejemplo: `PED-2026-0001`), independiente de la clave UUID.
- **Snapshots históricos (`RF-PED-03`):** al confirmar el pedido, cada prenda guarda la instantánea del precio acordado, nombre del tipo de prenda, cargo de materiales y las medidas `JSONB` vigentes del destinatario, evitando que futuros cambios en catálogo alteren pedidos existentes.
- **Fecha prometida mínima (`DEC-22`):** la fecha prometida debe respetar un margen mínimo de **3 días hábiles** (contando lunes a sábado por defecto o excluyendo días configurados como no laborables).
- **Bitácora de observaciones de taller (`RF-PED-06`):** además de la observación inicial de la cotización, los pedidos admiten notas cronológicas de seguimiento (pruebas de entalle, ajustes e indicaciones operativas) con autor y marca de tiempo.

---

## 2. Trabajo técnico

### 2.1 Dominio (`Wardrobe.Core`)

-   [x] Crear enumeraciones `EstadoCotizacion`, `EstadoPedido`, `EstadoPrendaPedido`, `TipoAjustePrecio` y `ComplejidadDiseno`.
-   [x] Crear entidades `Cotizacion` y `CotizacionDetalle` heredando de `BaseEntity`.
-   [x] Crear entidades `Pedido`, `PedidoPrenda` y `PedidoObservacion` heredando de `BaseEntity` (con correlativo único, fecha prometida, fecha estimada, *snapshots* comerciales/medidas y bitácora de seguimiento).
-   [x] Definir interfaces de repositorio (`ICotizacionRepository`, `IPedidoRepository`).

### 2.2 Infraestructura y Migraciones (`Wardrobe.Infrastructure`)

-   [x] Agregar `DbSet` y configuraciones Fluent API para `Cotizaciones`, `CotizacionDetalles`, `Pedidos`, `PedidoPrendas` y `PedidoObservaciones` (índices únicos para correlativos `COT-YYYY-NNNN` y `PED-YYYY-NNNN`, `numeric(12,2)` y `jsonb` para *snapshots* de medidas).
-   [x] Implementar repositorios con generación segura de correlativos anuales e inclusión de detalles, notas de seguimiento y cliente/destinatario.
-   [x] Generar y aplicar migraciones de EF Core (`Fase3CotizacionesPedidos`, `Fase3PedidoObservaciones`).

### 2.3 Aplicación y API (`Wardrobe.Application` y `Wardrobe.API`)

-   [x] Implementar DTOs (`Dtos/Cotizaciones/`, `Dtos/Pedidos/`), validadores `FluentValidation` y servicios (`ICotizacionService`, `IPedidoService`).
-   [x] Exponer `CotizacionesController` (`/api/cotizaciones`) con creación, listado, detalle, cambio de estado y conversión a pedido (`POST /api/cotizaciones/{id}/convertir-pedido`).
-   [x] Exponer `PedidosController` (`/api/pedidos`) con listado, búsqueda por correlativo/cliente, consulta de detalle con *snapshots* y registro de observaciones de seguimiento (`POST /api/pedidos/{id}/observaciones`).

### 2.4 Frontend móvil y escritorio (`wardrobe-react/`)

-   [x] Crear módulo `src/features/cotizaciones/` (listado con filtro por estado, creación de cotización multiprenda y conversión a pedido).
-   [x] Crear módulo `src/features/pedidos/` (listado con correlativo `PED-...`, detalle con línea de tiempo, resumen económico, ficha de confección y bitácora de observaciones de taller).
-   [x] Conectar rutas protegidas en `src/router/routes.ts`, barra lateral (`SideBarComponent.tsx`) y dock móvil (`MainLayout.tsx`).

---

## 3. Salida y criterio de cierre

1.  Migraciones `Fase3CotizacionesPedidos` y `Fase3PedidoObservaciones` aplicadas en PostgreSQL.
2.  Creación de cotización multiprenda, cambio de estado y conversión a pedido con correlativo `PED-YYYY-NNNN` y *snapshots* verificados vía API.
3.  Flujo completo operable desde `wardrobe-react` en escritorio y móvil.
