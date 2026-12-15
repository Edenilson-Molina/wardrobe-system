# 01. Visión y alcance

## 1.1 Visión del producto

Wardrobe es una aplicación web adaptable, orientada a dispositivos
móviles, para administrar las operaciones de un taller de confección:
clientes, cotizaciones, pedidos, prendas, medidas, pagos, producción,
planificación y entrega.

El objetivo principal es centralizar la información que hoy puede quedar
distribuida entre conversaciones, notas y registros manuales, y
facilitar el seguimiento de cada trabajo.

## 1.2 Problema que se busca resolver

El taller necesita una forma sencilla de: 
- Registrar solicitudes y datos de clientes. 
- Preparar cotizaciones antes de comprometerse con un trabajo. 
- Registrar pedidos con una o varias prendas. 
- Conservar las medidas y especificaciones de cada prenda. 
- Controlar anticipos, abonos y liquidaciones. 
- Conocer el estado de producción de cada prenda. 
- Planificar el trabajo según capacidad, complejidad y fechas prometidas. 
- Saber qué está listo y cuándo puede entregarse.

## 1.3 Objetivos

### Objetivos del negocio

-   Reducir pérdida u omisión de información.
-   Mejorar el cumplimiento de fechas de entrega.
-   Facilitar el control de saldos pendientes.
-   Tener historial de clientes, pedidos, medidas y pagos.
-   Conocer la carga de trabajo y los cuellos de botella del taller.

### Objetivos del producto

-   Interfaz mobile-first para Android.
-   Registro rápido de pedidos y prendas.
-   Flujo de producción claro y trazable.
-   Planificación semanal asistida por el sistema.
-   Historial de cambios y operaciones relevantes.

## 1.4 Usuarios y roles

| Rol | Responsabilidad |
| --- | --- |
| Administrador | Configura el taller, usuarios, catálogo y parámetros |
| Sastre / responsable de producción | Consulta trabajos, registra sesiones, actualiza actividades |
| Recepción / ventas | Registra clientes, cotizaciones, pedidos y pagos |
| Usuario operativo | Puede combinar funciones según permisos |

En la operación actual pueden registrar pedidos el sastre y otra
persona. El diseño debe permitir más de un usuario sin asumir que cada
rol corresponde a una persona distinta.

## 1.5 Contexto operativo conocido

-   Los clientes normalmente llegan al taller en persona.
-   WhatsApp es el principal canal de comunicación digital.
-   Las medidas pueden tomarse en el taller o en el domicilio del
    cliente.
-   Se reciben pagos mediante anticipo y liquidación, pudiendo existir
    abonos.
-   El volumen aproximado informado es de 5 a 15 pedidos mensuales.
-   El sastre utiliza un teléfono Android como dispositivo principal.
-   El cliente suele proporcionar la tela; en algunos casos el taller la
    compra.

## 1.6 Alcance funcional propuesto para el MVP

1.  Clientes y destinatarios de prendas.
2.  Catálogo de tipos de prenda y esquema de medidas.
3.  Cotizaciones y conversión a pedido.
4.  Pedidos con múltiples prendas.
5.  Captura e historial de medidas.
6.  Precios, ajustes y costos de materiales.
7.  Registro de pagos y saldo.
8.  Producción por prenda con flujo fijo.
9.  Tareas y sesiones de trabajo.
10. Plan semanal básico con edición manual.
11. Entrega del pedido.
12. Historial y reportes operativos básicos.

## 1.7 Fuera del alcance inicial

-   Aplicación Android nativa independiente.
-   Chatbot de IA para atención al cliente.
-   Microservicios.
-   RabbitMQ u otra plataforma de mensajería distribuida.
-   Contabilidad general completa.
-   Inventario integral de telas y suministros.
-   Optimización matemática avanzada de producción.
-   Integración automática bidireccional con WhatsApp desde el primer
    lanzamiento.

## 1.8 Experiencia de uso

Se recomienda una Progressive Web App (PWA) responsive. Debe poder
instalarse desde el navegador Android y ofrecer navegación similar a una
aplicación. Se puede considerar captura de borradores offline, pero
pagos, cambios críticos de producción y entrega requieren confirmación
del servidor.

## 1.9 Indicadores de éxito inicial

-   Porcentaje de pedidos registrados completamente.
-   Pedidos con saldo y fecha de entrega visibles.
-   Tiempo necesario para registrar un pedido.
-   Prendas terminadas por semana.
-   Porcentaje de pedidos entregados a tiempo.
-   Cantidad de correcciones o retrabajos.
