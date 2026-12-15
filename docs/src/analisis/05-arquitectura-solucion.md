# 05. Arquitectura de la solución

## 7.1 Arquitectura propuesta

Monolito modular con Clean Architecture en backend y frontend organizado
por funcionalidades.

No se recomienda microservicios para el volumen y alcance iniciales.

## 7.2 Tecnologías propuestas

| Capa | Tecnología |
| --- | --- |
| Backend | .NET / ASP.NET Core Web API |
| Arquitectura backend | Clean Architecture |
| Frontend | React + TypeScript |
| Experiencia móvil | PWA responsive |
| Base de datos | PostgreSQL |
| Persistencia | Entity Framework Core |
| Contenedores | Docker Compose |
| API | REST/JSON |
| Procesos en segundo plano | .NET BackgroundService |
| Migraciones | EF Core Migrations o herramienta acordada |

Las versiones concretas deben fijarse al iniciar el repositorio y
comprobar compatibilidad entre paquetes.

## 7.3 Backend

Estructura conceptual:

``` text
src/
  Wardrobe.Domain/
    Customers/
    Catalog/
    Quotations/
    Orders/
    Measurements/
    Payments/
    Materials/
    Production/
    Planning/
    Deliveries/

  Wardrobe.Application/
    Customers/
    Quotations/
    Orders/
    Payments/
    Production/
    Planning/

  Wardrobe.Infrastructure/
    Persistence/
    Configurations/
    Repositories/
    Notifications/
    BackgroundJobs/

  Wardrobe.Api/
    Endpoints/
    Middleware/
    Security/
```

Responsabilidades: - **Domain:** entidades, value objects, invariantes y
reglas puras. - **Application:** casos de uso, coordinación, validación
y transacciones. - **Infrastructure:** PostgreSQL, EF Core, servicios
externos y tareas en segundo plano. - **API:** autenticación, endpoints,
contratos HTTP y manejo de errores.

## 7.4 Frontend

Estructura conceptual:

``` text
src/
  app/
  features/
    customers/
    catalog/
    quotations/
    orders/
    measurements/
    payments/
    production/
    planning/
    deliveries/
  shared/
    components/
    hooks/
    services/
    types/
```

La interfaz debe priorizar: - Botones grandes y acciones frecuentes
accesibles. - Formularios cortos y progresivos. - Búsqueda rápida de
clientes y pedidos. - Vista de trabajo del día. - Estado de cada prenda
visible. - Captura de sesiones con pocos toques. - Confirmación clara
para pagos y entrega.

## 7.5 Módulos del monolito

-   Clientes.
-   Catálogo.
-   Cotizaciones.
-   Pedidos.
-   Medidas.
-   Pagos.
-   Materiales.
-   Producción.
-   Planificación.
-   Entregas.
-   Notificaciones.
-   Reportes.

Los módulos pueden compartir una base PostgreSQL, manteniendo límites
claros en código y casos de uso.

## 7.6 Transacciones

Ejemplos de operaciones transaccionales: - Convertir cotización aceptada
en pedido y generar prendas. - Confirmar anticipo y habilitar
producción. - Generar tareas iniciales de una prenda sin duplicados. -
Completar tarea y desbloquear sucesora. - Confirmar entrega después de
validar prendas y saldo.

## 7.7 Notificaciones y Outbox

Cuando se implemente WhatsApp API: 1. El caso de uso guarda el cambio de
negocio y un evento Outbox en la misma transacción. 2. Un
`BackgroundService` lee eventos pendientes. 3. Envía el mensaje al
proveedor. 4. Guarda resultado y reintenta fallos temporales. 5. Evita
duplicados mediante identificadores idempotentes.

Estados sugeridos: `PENDIENTE`, `ENVIADA`, `ENTREGADA`, `FALLIDA`.
Enviada no significa leída.

No es necesario incorporar RabbitMQ inicialmente.

## 7.8 Offline y conectividad

La PWA puede permitir: - Consultar datos previamente cargados, si se
implementa caché segura. - Guardar borradores de formularios. - Capturar
información temporalmente sin conexión.

No debe confirmar localmente: - Pagos. - Entrega. - Cambios críticos de
producción. - Confirmación de pedidos.

Estas operaciones deben sincronizarse y validarse con el servidor.

## 7.9 Seguridad

-   Autenticación para usuarios internos.
-   Autorización por permisos.
-   HTTPS.
-   Validación del lado servidor.
-   Protección de datos de clientes.
-   Copias de seguridad y restauración probada.
-   Registro de operaciones sensibles.
-   No almacenar secretos en el frontend ni en el repositorio.

## 7.10 Despliegue inicial

Una composición simple puede incluir: - Contenedor API. - Contenedor
frontend o servidor estático. - PostgreSQL. - Volumen persistente para
datos. - Proxy HTTPS en el entorno productivo.

Separar entornos de desarrollo, pruebas y producción. Las copias de
seguridad deben almacenarse fuera del mismo volumen del contenedor de
base de datos.
