# 03. Producción y planificación

## 5.1 Decisiones confirmadas

| Tema | Decisión |
| --- | --- |
| Definición de tareas | Flujo fijo |
| Capacidad de salida | Semanal |
| Complejidad | Puntos |
| Registro de tiempos | Híbrido: automático con corrección |
| Trabajo sobre una tarea | Una tarea puede tener varias sesiones |
| Corte | Días específicos configurables |
| Asignación | Híbrida: sistema propone y responsable ajusta |

## 5.2 Flujo fijo de actividades

Secuencia propuesta seleccionada para el análisis:

1.  `CORTE`
2.  `COSTURA`
3.  `PRUEBA`
4.  `AJUSTES`
5.  `REVISION_FINAL`

Las actividades son una estructura común para todas las prendas. Los
tiempos y puntos estimados pueden variar por prenda, complejidad o
información histórica.

La política para actividades que no aplican a una prenda sigue
pendiente: - A: omitir con justificación. - B: todas obligatorias. - C:
reglas fijas de aplicabilidad.

No asumir una opción hasta que el negocio la confirme.

## 5.3 Tareas y ciclos

Una `TareaProduccion` representa una actividad de una prenda y un ciclo
específico.

Ejemplo: - `AJUSTES`, ciclo 1. - `AJUSTES`, ciclo 2.

Los ciclos deben ser explícitos para no sobrescribir el trabajo previo.
La política exacta para repetir prueba después de un nuevo ajuste debe
definirse; la propuesta es que cada nuevo ciclo de ajuste vuelva a
requerir una validación de prueba antes de revisión final.

## 5.4 Dependencias

El flujo inicial es secuencial: - COSTURA depende de CORTE. - PRUEBA
depende de COSTURA. - AJUSTES depende de PRUEBA. - REVISION_FINAL
depende de que los ajustes hayan terminado o hayan sido declarados no
requeridos y que la última validación necesaria esté completada.

Aunque el flujo sea fijo, se recomienda persistir dependencias para
habilitar consultas consistentes y evitar codificar toda la lógica
únicamente en la interfaz.

Debe impedirse: - Dependencia de una tarea consigo misma. - Ciclos en el
grafo de dependencias. - Completar una tarea con predecesoras
obligatorias pendientes. - Crear tareas duplicadas para el mismo ciclo y
actividad.

## 5.5 Estados de tarea propuestos

| Estado | Descripción |
| --- | --- |
| `BLOQUEADA` | Tiene una o más dependencias pendientes |
| `DISPONIBLE` | Puede comenzar |
| `PLANIFICADA` | Tiene bloque de tiempo asignado |
| `EN_PROGRESO` | Tiene una sesión abierta |
| `PAUSADA` | Ya comenzó, pero no hay sesión activa |
| `COMPLETADA` | Trabajo terminado |
| `NO_REQUERIDA` | Actividad omitida con autorización y motivo, si se aprueba esa política |

El estado de la tarea es distinto del estado agregado de la prenda.

## 5.6 Estado de la prenda

Estados orientativos: - `PENDIENTE` - `EN_CORTE` - `EN_COSTURA` -
`EN_PRUEBA` - `EN_AJUSTES` - `EN_REVISION` - `TERMINADO`

El estado puede derivarse de las tareas y dependencias. Si se persiste
para consulta rápida, debe actualizarse transaccionalmente o tratarse
como una proyección reconciliable.

### Tablero Kanban operativo por etapa

Para la operación diaria del taller, el avance de las prendas habilitadas se visualiza en un tablero Kanban organizado por etapa activa (`Corte`, `Costura`, `Prueba`, `Ajustes`, `Revisión final` y `Terminado`). Cada tarjeta representa una prenda en curso con su correlativo de pedido, destinatario, prioridad de entrega, estado de la tarea vigente y tiempo acumulado, permitiendo iniciar, pausar o completar sesiones, omitir una etapa con justificación o abrir un nuevo ciclo de ajustes sin violar las dependencias secuenciales del flujo fijo.

## 5.7 Sesiones de trabajo

Una tarea puede contener múltiples sesiones. Cada sesión representa un
intervalo real de ejecución.

Campos sugeridos: - `Id` - `TareaProduccionId` - `Inicio` - `Fin`
nullable - `MinutosEfectivos` nullable mientras esté abierta -
`OrigenRegistro`: `AUTOMATICO`, `MANUAL`, `CORREGIDO` -
`MotivoCorreccion` - `RegistradoPor` - `FechaRegistro`

Acciones: - Iniciar sesión. - Finalizar sesión. - Corregir sesión. -
Completar tarea.

Reglas: - Una tarea no puede tener más de una sesión abierta. - No se
puede completar una tarea mientras tenga una sesión abierta. - La hora
final debe ser posterior a la inicial. - Las correcciones requieren
motivo y auditoría. - El tiempo efectivo de tarea es la suma de sus
sesiones cerradas. - Una tarea completada no se reabre silenciosamente.

Índice parcial recomendado:

``` sql
CREATE UNIQUE INDEX uq_sesion_activa_tarea
ON sesiones_trabajo (tarea_produccion_id)
WHERE fin IS NULL;
```

## 5.8 Capacidad semanal

La planificación usa puntos para representar complejidad y carga
relativa. Los puntos iniciales son estimaciones, no mediciones exactas.

Se deben distinguir: - Capacidad semanal planificada. - Puntos
asignados. - Puntos ejecutados. - Prendas terminadas. - Trabajo en
proceso (WIP).

No se debe asumir una meta numérica hasta observar varias semanas de
operación real.

La meta de prendas terminadas por semana y la capacidad en puntos son
indicadores complementarios, no equivalentes.

## 5.9 Disponibilidad por actividad

El taller puede tener restricciones específicas: - Corte en días
definidos. - Costura disponible en otros días. - Pruebas sujetas a
disponibilidad del cliente. - Ajustes y revisión sujetos a carga real.

Entidad propuesta `DisponibilidadEtapa`: - Actividad. - Día de semana. -
Minutos disponibles. - Activa.

Puede complementarse con `JornadaTaller` para horario general.

## 5.10 Plan semanal

### PlanProduccion

-   Período de inicio y fin.
-   Capacidad de puntos.
-   Meta de prendas terminadas.
-   Puntos planificados y ejecutados.
-   Estado: borrador, confirmado, cerrado.

### PlanPrenda

-   Relación entre plan y prenda.
-   Puntos asignados como snapshot.
-   Prioridad.

### BloquePlanificado

-   Tarea.
-   Plan.
-   Fecha.
-   Minutos planificados.
-   Estado.

Una tarea puede distribuirse en bloques de varios días.

**Importante:** un bloque planificado no es una sesión real. Los bloques
representan intención; las sesiones representan ejecución.

## 5.11 Generación de propuesta

1.  Obtener prendas habilitadas para producción.
2.  Consultar tareas disponibles según dependencias.
3.  Calcular carga estimada en puntos y minutos.
4.  Aplicar días de corte y disponibilidad por actividad.
5.  Considerar fecha prometida, antigüedad, urgencia y materiales.
6.  Proponer tareas y bloques.
7.  Permitir cambios manuales.
8.  Confirmar el plan semanal.

El planificador inicial debe ser determinista y basado en reglas
simples. No se recomienda comenzar con un optimizador complejo.

## 5.12 Criterios de prioridad

Orden sugerido: 1. Viabilidad y fecha comprometida. 2. Fecha de entrega
más próxima. 3. Antigüedad del pedido. 4. Tareas que desbloquean trabajo
posterior. 5. Urgencia comercial aprobada. 6. Disponibilidad de medidas
y materiales.

Una urgencia no puede saltarse dependencias ni crear capacidad
inexistente.

## 5.13 Métricas

-   Prendas terminadas por semana.
-   Puntos ejecutados por semana.
-   Tiempo estimado frente a tiempo efectivo.
-   Tiempo por actividad.
-   Tiempo de espera entre actividades.
-   WIP por etapa.
-   Entregas a tiempo.
-   Cantidad de ciclos de ajustes.
-   Desviación de carga planificada frente a real.

## 5.14 Calibración

Durante las primeras semanas: - Registrar sesiones con la menor fricción
posible. - Corregir tiempos olvidados con motivo. - Comparar
estimaciones y tiempos reales. - Ajustar puntos y minutos base
gradualmente. - Identificar el cuello de botella antes de aumentar
metas. - Mantener una reserva de capacidad para interrupciones y
retrabajo.
