# AGENTS.md — Estándares de Desarrollo y Diseño (`wardrobe-react`)

Este documento define las convenciones de arquitectura, código, interfaz de usuario y flujo de trabajo para el repositorio frontend **Atelier Elmer / Wardrobe React** (`React 19 + TypeScript + Vite + Tailwind CSS + shadcn/ui`).

---

## 1. Estructura del Proyecto

- `src/components/ui/`: Primitivos base de **shadcn/ui** (`Button`, `Input`, `Textarea`, `Select`, `Dialog`, `Card`, `Badge`, `Table`, `Tabs`, `Progress`, `Skeleton`, `Tooltip`, etc.).
- `src/components/shared/`: Componentes transversales de negocio y UI (`AlternatingTimeline`, `CommandPalette`, `DataTable`, `EmptyState`, `ErrorBanner`, `GarmentIcon`, `GeneroIcon`, `ViewToggle`, `WardrobeLogo`).
- `src/features/<modulo>/`: Módulos organizados por dominio (`auth`, `catalogo`, `clientes`, `cotizaciones`, `dashboard`, `pedidos`, `shared`). Cada módulo separa:
  - `pages/`: Orquestación de estado, carga de datos y composición de vista.
  - `components/`: Tarjetas, listas, diálogos y formularios reutilizables del dominio.
  - `services/`: Llamadas HTTP a la API.
  - `schemas/`: Esquemas de validación **Zod** (cuando aplica).
  - `types/`: Contratos e interfaces TypeScript.
- `src/utils/` y `src/lib/`: Utilidades compartidas (`apiError.ts`, `utils.ts`).

---

## 2. Estándares de Diseño y UI

### Componentes shadcn/ui primero
- **Siempre priorizar componentes de `shadcn/ui`** (`@/components/ui/*`) para botones, entradas, textareas, selectores, modales (`Dialog`), pestañas (`Tabs`), tarjetas (`Card`), tablas (`Table`), badges (`Badge`) y esqueletos de carga (`Skeleton`).
- Solo usar elementos HTML nativos cuando no exista un componente equivalente en `shadcn/ui`.

### Identidad Visual y Tokens de Color
Los tokens base están definidos en `src/index.css`:
- **Modo Claro (Atelier cálido):**
  - Fondos de página / superficies suaves: crema `#FBF3E6` / `#EFE7DB` / `#F5EDE1` y blanco `#FFFFFF` en tarjetas.
  - Primario (Azul marino): `#142334` / `#254D70`.
  - Acento / Dorado latón: `#7C5730` / `#B4885D` / `#FFEEE0`.
  - Bordes: `#CDC6BA`.
  - Estados: éxito `#1F6E43`, advertencia `#F59E0B`, error `#BA1A1A` (`#FFDAD6` en fondo).
- **Modo Oscuro:**
  - Fondos: `#0B131E` / `#111C2B` / `#162436`.
  - Acentos cálidos: `#EEBD8E` / `#FFDCBD`.
  - Bordes: `#2B3B4E`.
  - Error: `#FFB4AB` / `#93000A`.

### Tipografía, Datos y Semántica Visual
- **Números alineados:** Usar `tabular-nums` en precios, correlativos, porcentajes, conteos y fechas.
- **Iconografía semántica:**
  - Usar `GarmentIcon` para representar prendas (distinguiendo camisa, pantalón, etc.) en lugar de iconos genéricos fijos.
  - Usar `GeneroIcon` junto al nombre cuando corresponda indicar género; evitar textos entre paréntesis como `(hombre)` o `(mujer)` en títulos y tarjetas.
  - Usar `EmptyState` con un icono representativo de `lucide-react` y una acción clara cuando una lista esté vacía.
- **Lenguaje claro:** Evitar términos demasiado técnicos en botones, etiquetas y mensajes visibles para el usuario final.
- **Botones y anchos:** Normalizar el ancho de los botones según su contexto (evitar botones innecesariamente anchos o textos largos; usar modales de confirmación para acciones sensibles).

### Animaciones, Modales y Formularios Inline
- **Transiciones suaves:** Utilizar `.animate-atelier-enter` y `.animate-atelier-stagger` (respetando `prefers-reduced-motion`) y transiciones CSS suaves para evitar parpadeos al alternar vistas, listas o formularios inline.
- **Modales (`Dialog`):** Deben mostrarse centrados y con altura/scroll interno controlado para evitar desbordamientos en pantallas pequeñas o listas largas.
- **Grids responsivos:** Adaptar la densidad según pantalla (por ejemplo, `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4` para visualización y captura de medidas en escritorio).
- **Espaciado en formularios:** Mantener separación clara entre `Label` y controles (`space-y-1.5` o `space-y-2`) para que las etiquetas nunca queden pegadas al borde de `Input` o `SelectTrigger`.

---

## 3. Estándares de Código

### Modularidad y Granularidad
- Mantener los archivos de página (`*Page.tsx`) enfocados en la orquestación de estado, carga de datos y composición.
- Extraer tarjetas, listas, diálogos y formularios complejos a `src/features/<modulo>/components/`.
- Extraer patrones visuales repetidos entre módulos (como `AlternatingTimeline`) a `src/components/shared/`.

### Validación y Manejo de Errores
- **Validación con Zod:** Estandarizar la validación de formularios con esquemas `zod`.
- **Feedback visual en campos:**
  - Pasar `aria-invalid={Boolean(error)}` al `Input`, `Textarea` o `SelectTrigger` para activar el borde rojo de error.
  - Mostrar el mensaje de validación debajo del campo con texto descriptivo.
- **Errores generales:** Mostrar `ErrorBanner` (con icono) y hacer `scrollIntoView` hacia el banner cuando un error impida enviar un formulario largo.
- **Errores de API:** Extraer mensajes legibles usando `getApiErrorMessage(error, fallback)` desde `@/utils/apiError`.

### Limpieza y Verificación
- No incluir códigos internos de especificación o requerimientos (`DEC-*`, `RF-*`, etc.) en comentarios del código fuente.
- Preservar la integridad de las respuestas HTTP y tipos definidos en `services/` y `types/`.
- **Antes de cerrar cualquier cambio:** ejecutar `npm run build` (`tsc -b && vite build`) y confirmar que termina con código de salida `0`.

---

## 4. Control de Versiones (Git)

- Realizar **commits granulares** y descriptivos por módulo, componente o mejora específica (evitar un único commit masivo que mezcle cambios distintos).
- Verificar `npm run build` antes de hacer `commit` y `push`.
