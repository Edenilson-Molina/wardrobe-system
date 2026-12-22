import type { DefaultTheme } from 'vitepress'

// Cada enlace lleva un icono (SVG en src/public/icons). El orden es explícito:
// el análisis es secuencial (01 → 07) y no conviene ordenarlo alfabéticamente.
const icon = (name: string) => `/icons/${name}.svg`

export const sidebar: DefaultTheme.SidebarItem[] = [
  {
    text: 'Empezar',
    items: [
      { text: 'Bienvenida', link: '/', icon: icon('house') },
      { text: 'Contexto del sistema', link: '/workspace-principal', icon: icon('layout-dashboard') },
      { text: 'Flujo del taller', link: '/informacion-del-flujo', icon: icon('workflow') },
    ],
  },
  {
    text: 'Requerimientos',
    items: [
      { text: 'Visión y alcance', link: '/requerimientos/01-vision-y-alcance', icon: icon('target') },
      { text: 'Requerimientos funcionales y no funcionales', link: '/requerimientos/02-requerimientos', icon: icon('list-checks') },
      { text: 'Historias de usuario', link: '/requerimientos/03-historias-de-usuario-y-criterios', icon: icon('users') },
    ],
  },
  {
    text: 'Análisis y diseño',
    items: [
      { text: 'Modelo de dominio', link: '/analisis/01-modelo-de-dominio', icon: icon('network') },
      { text: 'Procesos y reglas de negocio', link: '/analisis/02-procesos-y-reglas-de-negocio', icon: icon('scale') },
      { text: 'Producción y planificación', link: '/analisis/03-produccion-y-planificacion', icon: icon('calendar-days') },
      { text: 'Modelo relacional PostgreSQL', link: '/analisis/04-modelo-relacional-postgresql', icon: icon('database') },
      { text: 'Arquitectura de la solución', link: '/analisis/05-arquitectura-solucion', icon: icon('server') },
      { text: 'Decisiones y pendientes', link: '/analisis/06-decisiones-y-pendientes', icon: icon('route') },
      { text: 'Plan de implementación', link: '/analisis/07-plan-de-implementacion', icon: icon('flag') },
    ],
  },
  {
    text: 'Desarrollo',
    items: [
      { text: 'Mapa de fases', link: '/desarrollo/', icon: icon('git-branch') },
      { text: 'Fase 1 · Fundaciones', link: '/desarrollo/fase-01', icon: icon('rocket') },
      { text: 'Fase 2 · Clientes y catálogo', link: '/desarrollo/fase-02', icon: icon('ruler') },
      { text: 'Fase 3 · Cotizaciones y pedidos', link: '/desarrollo/fase-03', icon: icon('file-text') },
      { text: 'Fase 4 · Pagos y materiales', link: '/desarrollo/fase-04', icon: icon('scale') },
      { text: 'Fase 5 · Producción y Kanban', link: '/desarrollo/fase-05', icon: icon('workflow') },
      { text: 'Fase 6 · Planificación semanal', link: '/desarrollo/fase-06', icon: icon('calendar-days') },
      { text: 'Fase 7 · Entregas y reportes', link: '/desarrollo/fase-07', icon: icon('flag') },
      { text: 'Fase 8 · Usuarios y roles', link: '/desarrollo/fase-08', icon: icon('users') },
      { text: 'Respaldo de PostgreSQL', link: '/desarrollo/docs/respaldo-postgresql', icon: icon('hard-drive') },
    ],
  },
]
