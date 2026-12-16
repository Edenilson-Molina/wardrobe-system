import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'
import { nav, sidebar, markdown, vite } from './settings'

export default withMermaid(
  defineConfig({
    srcDir: 'src',
    lang: 'es-ES',
    title: 'Atelier Elmer',
    description: 'Documentación de análisis, requerimientos y seguimiento de construcción de Atelier Elmer',
    cleanUrls: true,
    lastUpdated: false,

    // Los enlaces a ../../../backend/ salen de la carpeta de docs: son referencias al repositorio, no páginas.
    ignoreDeadLinks: [/backend\//],

    markdown,
    vite,

    themeConfig: {
      logo: { light: '/logo.svg', dark: '/logo-dark.svg' },
      nav,
      sidebar,
      search: {
        provider: 'local',
        options: {
          translations: {
            button: { buttonText: 'Buscar', buttonAriaLabel: 'Buscar' },
            modal: {
              noResultsText: 'Sin resultados para',
              resetButtonTitle: 'Limpiar búsqueda',
              footer: { selectText: 'seleccionar', navigateText: 'navegar', closeText: 'cerrar' },
            },
          },
        },
      },
      outline: { level: [2, 3], label: 'En esta página' },
      docFooter: { prev: 'Anterior', next: 'Siguiente' },
      returnToTopLabel: 'Volver arriba',
      sidebarMenuLabel: 'Menú',
      darkModeSwitchLabel: 'Tema',
      lightModeSwitchTitle: 'Cambiar a tema claro',
      darkModeSwitchTitle: 'Cambiar a tema oscuro',
    },

    mermaid: {},
  }),
)
