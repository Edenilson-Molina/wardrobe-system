# Fase 7 — Entrega completa del pedido, reportes y plantillas de notificación

**Objetivo:** cerrar el ciclo operativo completo del taller implementando el registro auditado de entrega conjunta del pedido (validando saldo cero y todas las prendas terminadas), reportes operativos de producción, entregas y cumplimiento, y plantillas de mensajes reutilizables para comunicación con el cliente (sin acoplarse todavía a WhatsApp Business Cloud API, conforme a `9.4`).

**Requerimientos y decisiones cubiertos:** `RF-ENT-01`, `RF-ENT-02`, `RF-ENT-03`, `RF-NOT-01`, `RF-NOT-04`, `DEC-08`, `DEC-24`, `RNF-02`.

---

## 1. Reglas de negocio clave

- **Entrega completa y conjunta (`RF-ENT-01`, `DEC-08`):** en el MVP la entrega aplica sobre el pedido completo; no se habilitan entregas parciales por prenda.
- **Validación estricta de saldo (`RF-ENT-02`):** no se puede registrar la entrega si el pedido presenta saldo pendiente (`TotalAcordado - TotalPagadoConfirmado > 0`).
- **Validación estricta de prendas (`RF-ENT-03`):** todas las prendas del pedido deben encontrarse en estado `Terminada` antes de marcar el pedido como `Entregado`.
- **Control de acceso (`DEC-24`):** registrar la entrega requiere el permiso granular `ENTREGAS_REGISTRAR`, dejando trazabilidad de fecha real de entrega, quién entregó, quién recibió y observaciones opcionales.
- **Reportes operativos:** métricas reales acumuladas de pedidos entregados, cumplimiento de fechas prometidas, tiempos invertidos por actividad (`Corte`, `Costura`, `Prueba`, `Ajustes`, `Revisión final`) e ingresos cobrados por período.
- **Plantillas de mensajes (`RF-NOT-01`, `RF-NOT-04`):** generación de mensajes prellenados por evento (*Listo para prueba*, *Pedido terminado para entrega*, *Confirmación de entrega*) listos para copiar o abrir en WhatsApp sin depender aún de la integración externa de WhatsApp Business Cloud API.

---

## 2. Trabajo técnico

### 2.1 Dominio (`Wardrobe.Core`)

-   [x] Agregar campos/método de entrega en `Pedido` (`FechaEntregaReal`, `EntregadoPorUsuarioId`, `EntregadoPorNombre`, `RecibidoPorNombre`, `NotasEntrega` y método `RegistrarEntrega(...)` validando `Estado == Terminado`, todas las prendas `Terminada` y saldo pendiente `== 0`).
-   [x] Crear entidad `PlantillaMensaje` (código de evento, título, cuerpo con variables, activa) y registro ligero de `EventoNotificacion` (`PedidoId`, `Canal`, `ContenidoGenerado`, `FechaRegistro`).
-   [x] Definir interfaces de repositorio para reportes y plantillas/eventos (`INotificacionRepository`).

### 2.2 Infraestructura y Migraciones (`Wardrobe.Infrastructure`)

-   [x] Actualizar configuración Fluent API de `Pedido` y agregar configuraciones para `PlantillasMensaje` / `EventosNotificacion`.
-   [x] Implementar `NotificacionSeeder` idempotente con las plantillas base del taller.
-   [x] Generar migración `Fase7EntregasReportes` (aplicada automáticamente al reiniciar `wardrobe-api`).

### 2.3 Aplicación y API (`Wardrobe.Application` y `Wardrobe.API`)

-   [x] Agregar `RegistrarEntregaRequest` y método `RegistrarEntregaAsync` en `IPedidoService` / `PedidoService`, expuesto en `PedidosController` (`POST /api/pedidos/{id:guid}/entregar` con `[TienePermiso(PermisosSistema.EntregasRegistrar)]`).
-   [x] Implementar `IReportesService` / `ReportesService` y `ReportesController` (`/api/reportes/resumen`) con filtros de fechas (entregas a tiempo, ingresos, tiempos por etapa y volumen por prenda).
-   [x] Implementar `INotificacionesService` / `NotificacionesController` (`/api/notificaciones`) para consultar plantillas y renderizar mensajes contextuales de un pedido/cliente.
-   [x] Implementar generación de ficha de pedido en PDF desde el backend con **QuestPDF** (`IFichaPedidoPdfGenerator` / `FichaPedidoPdfGenerator` y `GET /api/pedidos/{id:guid}/ficha-pdf`).

### 2.4 Frontend (`wardrobe-react/`)

-   [x] Integrar el diálogo **Registrar entrega** (`RegistrarEntregaDialog`) y el botón **Registrar entrega** en `PedidoDetallePage` (mostrando validaciones claras si falta pago o alguna prenda por terminar, y permitiendo marcar el pedido en estado `Entregado` en el `AlternatingTimeline`).
-   [x] Integrar botón rápido **Notificar** (`NotificarClienteDialog`) en `PedidoDetallePage` usando las plantillas contextuales (copiar mensaje o abrir WhatsApp Web con registro de historial).
-   [x] Crear módulo `src/features/reportes/` y página `/reportes` (`ReportesPage`) con `shadcn/ui` (filtros de rango, tarjetas KPI, tiempos por etapa y tabla de entregas) + enlace en `SideBarComponent`.

---

## 3. Salida y criterio de cierre

1.  Migración `Fase7EntregasReportes` aplicada en PostgreSQL y plantillas base inicializadas.
2.  Bloqueo de entrega por saldo pendiente o prendas sin terminar, registro exitoso de entrega y generación de ficha PDF con QuestPDF verificados vía API y UI.
3.  Módulo `/reportes` y plantillas de mensajes funcionales en escritorio y móvil cumpliendo `npm run build` (`tsc -b && vite build`).
4.  Prueba integral E2E con carga semanal (6 clientes, 6 pedidos/12 prendas, 10 peticiones paralelas por endpoint) aprobada sin errores (`20–108 ms` promedio).

---

## 4. Notas de escalabilidad futura

-   `ReportesService.GetResumenAsync` actualmente filtra el rango `desde`/`hasta` en memoria tras consultar pedidos y tareas (`AsNoTracking()`). Con la volumetría del taller responde en ~41 ms; si el histórico supera varios miles de pedidos, conviene trasladar el filtrado por rango de fechas y agregaciones directamente a SQL mediante consultas dedicadas en repositorio.
