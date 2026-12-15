# 03. Historias de usuario y criterios de aceptación

## Épica 1 — Clientes

### HU-CLI-01: Registrar cliente

Como usuario del taller, quiero registrar un cliente para reutilizar sus
datos en cotizaciones y pedidos.

**Criterios** - El nombre es obligatorio. - El teléfono puede usarse
para búsqueda. - El sistema advierte posibles duplicados. - El usuario
puede consultar el historial del cliente.

### HU-CLI-02: Registrar destinatario

Como usuario, quiero registrar quién usará la prenda, aunque no sea
quien paga.

**Criterios** - Un destinatario puede asociarse a un cliente. - Un
cliente puede contratar prendas para varios destinatarios. - No se exige
cuenta de usuario al destinatario.

## Épica 2 — Cotizaciones y pedidos

### HU-COT-01: Crear cotización

Como usuario, quiero preparar una cotización con varias prendas antes de
confirmar el trabajo.

**Criterios** - Se pueden agregar y quitar detalles mientras está en
borrador. - Cada detalle identifica tipo de prenda y destinatario. - El
sistema calcula subtotal y total. - La cotización puede enviarse,
aceptarse o rechazarse.

### HU-PED-01: Convertir cotización

Como usuario, quiero convertir una cotización aceptada en pedido.

**Criterios** - Se genera un correlativo único. - Se conservan precios y
condiciones acordados. - Se crean las prendas del pedido. - La operación
no genera pedidos duplicados ante reintentos.

## Épica 3 — Medidas

### HU-MED-01: Registrar medidas

Como usuario, quiero capturar medidas asociadas a una prenda.

**Criterios** - Se muestran los campos correspondientes al tipo de
prenda. - Se validan campos requeridos. - Se conserva unidad y versión
del esquema. - Se registra quién y cuándo tomó las medidas.

## Épica 4 — Pagos

### HU-PAG-01: Registrar anticipo

Como usuario, quiero registrar el anticipo del pedido.

**Criterios** - El monto debe ser positivo. - Se registra fecha, método
y responsable. - El saldo se recalcula. - La producción no inicia hasta
cumplir la política de anticipo.

### HU-PAG-02: Liquidar saldo

Como usuario, quiero registrar el pago final.

**Criterios** - El sistema muestra saldo pendiente. - No permite
liquidar con un monto inconsistente sin autorización. - El saldo queda
en cero al confirmar el pago correcto.

## Épica 5 — Producción

### HU-PRO-01: Generar tareas

Como responsable, quiero que Wardrobe genere el flujo fijo de tareas
para cada prenda habilitada.

**Criterios** - Se generan actividades en el orden configurado. - Se
crean dependencias. - No se duplican tareas al reintentar. - Los puntos
y minutos estimados quedan como snapshot.

### HU-PRO-02: Registrar sesión

Como sastre, quiero iniciar y finalizar sesiones de trabajo desde el
teléfono.

**Criterios** - Una tarea admite varias sesiones. - Solo puede existir
una sesión abierta por tarea. - Se calcula el tiempo efectivo al
finalizar. - La tarea no puede completarse con una sesión abierta.

### HU-PRO-03: Corregir tiempo

Como usuario autorizado, quiero corregir una sesión olvidada o mal
registrada.

**Criterios** - Se conserva el valor anterior. - Se exige motivo. - Se
registra usuario y fecha de corrección.

### HU-PRO-04: Completar actividad

Como responsable, quiero completar una tarea cuando el trabajo haya
terminado.

**Criterios** - No se completa si hay dependencias pendientes. - No se
completa con sesión abierta. - Se desbloquean las tareas sucesoras
elegibles.

## Épica 6 — Planificación

### HU-PLA-01: Generar plan semanal

Como responsable, quiero que el sistema proponga un plan semanal según
capacidad y disponibilidad.

**Criterios** - Considera puntos y minutos estimados. - Respeta días
disponibles por actividad. - Considera fechas comprometidas y
prioridades. - Muestra advertencias de sobrecarga.

### HU-PLA-02: Ajustar plan

Como responsable, quiero mover bloques antes de confirmar el plan.

**Criterios** - Se puede cambiar fecha y minutos. - Se valida la
disponibilidad de la etapa. - El plan conserva estado de borrador hasta
confirmación. - Los cambios quedan auditados.

## Épica 7 — Entrega

### HU-ENT-01: Entregar pedido

Como usuario, quiero registrar la entrega completa.

**Criterios** - Todas las prendas están terminadas. - El saldo del
pedido es cero. - Se registra fecha y responsable. - Si alguna condición
falla, se explica el motivo y no se registra la entrega.
