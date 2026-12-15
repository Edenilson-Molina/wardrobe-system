import type { UserConfig } from 'vite'

export const vite: UserConfig = {
  optimizeDeps: {
    // fastdom (dependencia de Mermaid) es un bundle UMD sin export default.
    // Sin este prebundle el modo dev deja la app en blanco.
    include: ['fastdom', 'fastdom/extensions/fastdom-promised.js'],
  },
}
