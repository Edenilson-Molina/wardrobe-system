# 02. Requerimientos funcionales y no funcionales

## 2.1 Convenciones

-   `RF`: requerimiento funcional.
-   `RNF`: requerimiento no funcional.
-   Prioridad: `MVP`, `Posterior` o `Por validar`.

## 2.2 Clientes y destinatarios

| ID | Requerimiento | Prioridad |
| --- | --- | --- |
| RF-CLI-01 | Registrar, consultar y actualizar clientes | MVP |
| RF-CLI-02 | Buscar clientes por nombre y datos de contacto | MVP |
| RF-CLI-03 | Consultar historial de cotizaciones y pedidos | MVP |
| RF-CLI-04 | Registrar destinatarios diferentes del cliente contratante | MVP |
| RF-CLI-05 | Permitir que un cliente contrate prendas para varias personas | MVP |
| RF-CLI-06 | Evitar exigir cuentas de usuario a menores o destinatarios | MVP |

**Regla:** `Cliente` representa a quien contrata o gestiona la compra;
`Destinatario` representa a quien usará la prenda. Pueden ser la misma
persona, pero no necesariamente.

## 2.3 Catálogo y medidas

| ID | Requerimiento | Prioridad |
| --- | --- | --- |
| RF-CAT-01 | Administrar tipos de prenda y su clasificación por género | MVP |
| RF-CAT-02 | Definir precio base por tipo de prenda | MVP |
| RF-MED-01 | Definir campos de medidas requeridos por tipo de prenda | MVP |
| RF-MED-02 | Registrar medidas por prenda de pedido | MVP |
| RF-MED-03 | Conservar una instantánea histórica de medidas | MVP |
| RF-MED-04 | Registrar quién, cuándo y dónde tomó las medidas | MVP |
| RF-MED-05 | Permitir campos de medidas flexibles mediante JSONB | MVP |

Los esquemas de medidas pueden variar por tipo de prenda. Se han
considerado como ejemplos camisa formal, pantalón, blazer, blusa y
vestido. Las medidas se expresan en centímetros, salvo que se acuerde
otra unidad.

## 2.4 Cotizaciones y pedidos

| ID | Requerimiento | Prioridad |
| --- | --- | --- |
| RF-COT-01 | Crear cotizaciones sin generar todavía un pedido confirmado | MVP |
| RF-COT-02 | Agregar varias prendas y destinatarios a una cotización | MVP |
| RF-COT-03 | Registrar ajustes de precio y materiales por prenda | MVP |
| RF-COT-04 | Marcar cotización enviada, aceptada, rechazada o vencida | MVP |
| RF-COT-05 | Convertir cotización aceptada en pedido | MVP |
| RF-PED-01 | Generar correlativo legible independiente del UUID | MVP |
| RF-PED-02 | Permitir varias prendas en un pedido | MVP |
| RF-PED-03 | Mantener precio acordado como instantánea histórica | MVP |
| RF-PED-04 | Registrar fecha prometida y fecha estimada | MVP |
| RF-PED-05 | Consultar estado comercial y avance de cada prenda | MVP |
| RF-PED-06 | Registrar bitácora de observaciones y notas de seguimiento posteriores a la confirmación | MVP |

## 2.5 Precios y materiales

| ID | Requerimiento | Prioridad |
| --- | --- | --- |
| RF-PRE-01 | Calcular precio desde precio base y ajustes | MVP |
| RF-PRE-02 | Registrar ajustes fijos o porcentuales | MVP |
| RF-PRE-03 | Registrar complejidad de diseño | MVP |
| RF-MAT-01 | Registrar materiales comprados por el taller | MVP |
| RF-MAT-02 | Asociar una compra a una o varias prendas | MVP |
| RF-MAT-03 | Conservar costo real y cargo al cliente por separado | MVP |
| RF-MAT-04 | Registrar cuando la tela es proporcionada por el cliente | MVP |

## 2.6 Pagos y entrega

| ID | Requerimiento | Prioridad |
| --- | --- | --- |
| RF-PAG-01 | Registrar anticipo y pagos adicionales | MVP |
| RF-PAG-02 | Calcular saldo desde pagos confirmados | MVP |
| RF-PAG-03 | Conservar historial de pagos | MVP |
| RF-PAG-04 | Corregir pagos mediante reversión/anulación auditada | MVP |
| RF-ENT-01 | Registrar entrega del pedido | MVP |
| RF-ENT-02 | Bloquear entrega si existe saldo pendiente | MVP |
| RF-ENT-03 | Bloquear entrega si alguna prenda no está terminada | MVP |

La entrega se definió inicialmente como completa y conjunta para todo el
pedido; no se contempla entrega parcial en el MVP.

## 2.7 Producción y planificación

| ID | Requerimiento | Prioridad |
| --- | --- | --- |
| RF-PRO-01 | Generar tareas al habilitar la producción de una prenda | MVP |
| RF-PRO-02 | Aplicar un flujo fijo de actividades | MVP |
| RF-PRO-03 | Gestionar dependencias entre tareas | MVP |
| RF-PRO-04 | Permitir varios ciclos de ajustes | MVP |
| RF-PRO-05 | Registrar múltiples sesiones por tarea | MVP |
| RF-PRO-06 | Iniciar, pausar, reanudar y finalizar sesiones | MVP |
| RF-PRO-07 | Permitir corrección manual auditada de tiempos | MVP |
| RF-PRO-08 | Visualizar y operar el avance de prendas en un tablero Kanban por etapa | MVP |
| RF-PLA-01 | Configurar capacidad y meta semanal | MVP |
| RF-PLA-02 | Configurar disponibilidad por actividad y día | MVP |
| RF-PLA-03 | Generar una propuesta de plan semanal | MVP |
| RF-PLA-04 | Permitir ajustes manuales antes de confirmar el plan | MVP |
| RF-PLA-05 | Distribuir una tarea en bloques de varios días | MVP |

## 2.8 Notificaciones

| ID | Requerimiento | Prioridad |
| --- | --- | --- |
| RF-NOT-01 | Registrar eventos que podrían generar notificaciones | Posterior |
| RF-NOT-02 | Enviar notificaciones de estado por WhatsApp | Posterior |
| RF-NOT-03 | Registrar estado de envío y reintentos | Posterior |
| RF-NOT-04 | Utilizar plantillas y respetar consentimiento y políticas del canal | Posterior |

La primera versión puede utilizar WhatsApp de forma manual y mensajes
preparados, sin integración API.

## 2.9 Requerimientos no funcionales

| ID | Requerimiento |
| --- | --- |
| RNF-01 | La interfaz debe ser mobile-first y usable en Android. |
| RNF-02 | La API debe validar reglas de negocio en servidor. |
| RNF-03 | Los cambios críticos deben ser transaccionales. |
| RNF-04 | Debe existir autenticación y autorización por permisos. |
| RNF-05 | Los cambios sensibles deben conservar auditoría. |
| RNF-06 | Deben realizarse copias de seguridad de PostgreSQL. |
| RNF-07 | Los importes monetarios deben usar tipos decimales, no punto flotante binario. |
| RNF-08 | Fechas y horas deben manejarse con zona horaria de forma consistente. |
| RNF-09 | La aplicación debe tolerar conectividad móvil intermitente sin confirmar operaciones críticas localmente. |
| RNF-10 | El diseño debe permitir evolucionar módulos sin introducir microservicios prematuramente. |

## 2.10 Criterios transversales

-   Toda operación debe identificar al usuario que la realizó cuando
    exista autenticación.
-   Los errores de validación deben explicar qué condición impide la
    operación.
-   Los correlativos visibles no sustituyen las claves UUID.
-   Los datos históricos acordados con el cliente no deben cambiar por
    modificaciones futuras del catálogo.
