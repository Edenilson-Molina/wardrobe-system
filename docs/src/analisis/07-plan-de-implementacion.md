# 07. Plan de implementación sugerido

## Fase 0 — Validación del proceso

**Objetivo:** cerrar reglas antes de construir.

-   Validar flujo fijo con el sastre.
-   Resolver actividades no aplicables.
-   Definir el ciclo de prueba y ajustes.
-   Confirmar reglas de anticipo, fecha y entrega.
-   Listar tipos de prenda y campos de medidas.
-   Revisar ejemplos reales de cotizaciones y pedidos.

**Salida:** reglas de negocio aprobadas y catálogo inicial.

## Fase 1 — Fundaciones técnicas

-   Crear solución .NET y proyectos por capa.
-   Crear frontend React + TypeScript.
-   Configurar PostgreSQL y Docker Compose.
-   Configurar migraciones, logging y manejo de errores.
-   Implementar autenticación y usuarios.
-   Establecer CI básico y ambientes.

**Salida:** aplicación desplegable con estructura y seguridad base.

## Fase 2 — Clientes, catálogo y medidas

-   CRUD de clientes.
-   Destinatarios.
-   Tipos de prenda.
-   Esquemas de medidas JSONB.
-   Captura de medidas y snapshots.
-   Búsqueda e historial.

**Salida:** registro confiable de clientes y datos de prendas.

## Fase 3 — Cotización y pedido

-   Crear cotización.
-   Detalles de cotización.
-   Ajustes de precio.
-   Correlativos.
-   Aceptación y conversión a pedido.
-   Snapshots comerciales.

**Salida:** flujo comercial de consulta a pedido confirmado.

## Fase 4 — Pagos y materiales

-   Registro de anticipo y abonos.
-   Cálculo de saldo.
-   Anulación/reversión auditada.
-   Compra de materiales.
-   Asignación de costos a prendas.
-   Validación de condiciones para iniciar producción.

**Salida:** control financiero básico por pedido.

## Fase 5 — Producción operativa

-   Catálogo de actividades fijas.
-   Generación idempotente de tareas.
-   Dependencias.
-   Estados de tarea y prenda.
-   Sesiones de trabajo.
-   Corrección auditada de tiempos.
-   Ciclos de ajustes.

**Salida:** el taller puede ejecutar y consultar el trabajo diario.

## Fase 6 — Planificación semanal

-   Configuración de capacidad.
-   Puntos por complejidad.
-   Disponibilidad por actividad y día.
-   Plan semanal en borrador.
-   Bloques planificados.
-   Ajuste manual y confirmación.
-   Métricas básicas de plan versus ejecución.

**Salida:** propuesta de planificación asistida.

## Fase 7 — Entrega, reportes y notificaciones

-   Registro de entrega completa.
-   Validaciones de saldo y prendas terminadas.
-   Reportes de producción y entregas.
-   Plantillas de mensajes.
-   Evaluar integración WhatsApp Business Cloud API.
-   Outbox y proceso de envío cuando se apruebe la integración.

**Salida:** ciclo completo y comunicaciones más automatizadas.

## 10.1 Orden recomendado del MVP

No se debe esperar a implementar planificación avanzada para poner a
prueba el registro comercial y productivo. Una versión útil puede salir
después de las fases 1 a 5, con planificación semanal manual o muy
sencilla.

## 10.2 Estrategia de validación

-   Probar con pedidos reales controlados.
-   Comparar el registro digital con el proceso actual durante un
    período corto.
-   Observar si el sastre puede completar tareas desde Android sin
    asistencia.
-   Medir cuánto tarda registrar cliente, prenda, medidas y pago.
-   Recoger tiempos reales antes de calibrar puntos.
-   Revisar errores de captura y campos que no aportan valor.
-   Ajustar el diseño antes de agregar automatizaciones.

## 10.3 Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Interfaz demasiado compleja para | Formularios cortos y pruebas con el |
| operación móvil | sastre |
| Estimaciones de capacidad | Medir varias semanas y recalibrar |
| incorrectas |  |
| Cambios de precio alteran pedidos | Snapshots comerciales |
| históricos |  |
| Pagos editados sin trazabilidad | Registros inmutables y reversión |
| Dos usuarios actualizan la misma | Concurrencia optimista y |
| tarea | restricciones |
| Conectividad inestable | Borradores offline; validación crítica en servidor |
| Planificador genera fechas | Reglas de capacidad y advertencias |
| inviables | explícitas |
| Alcance crece antes de validar MVP | Priorizar flujo comercial y producción esencial |

## 10.4 Definición de listo para el MVP

-   Se puede registrar cliente, destinatario y prenda.
-   Se puede cotizar y convertir a pedido.
-   Se conservan medidas y precios acordados.
-   Se registran anticipos y saldo.
-   Se generan tareas del flujo fijo por prenda.
-   Se registran sesiones de trabajo.
-   Se puede marcar una prenda terminada.
-   Se puede entregar un pedido solo si todas las prendas están
    terminadas y pagadas.
-   La experiencia se puede completar desde el teléfono Android.
-   Existe respaldo y restauración probada de datos.
