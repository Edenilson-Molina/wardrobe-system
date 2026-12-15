import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import { nextTick, onMounted, watch } from 'vue'
import { useData, useRoute } from 'vitepress'
import './styles/index.css'
import './styles/sidebar.css'

type IconItem = { text?: string; link?: string; icon?: string; items?: IconItem[] }

function collectIcons(items: IconItem[] = [], map: Record<string, string> = {}) {
  for (const item of items) {
    if (item.link && item.icon) map[item.link] = item.icon
    collectIcons(item.items, map)
  }
  return map
}

function decorateSidebar(sidebar: IconItem[]) {
  const icons = collectIcons(sidebar)
  document.querySelectorAll<HTMLAnchorElement>('.VPSidebar a.VPLink').forEach((link) => {
    const href = link.getAttribute('href')
    const src = href && icons[href]
    if (!src || link.querySelector('.icon')) return
    const span = document.createElement('span')
    span.className = 'icon'
    span.style.setProperty('--sidebar-icon', `url("${src}")`)
    link.querySelector('.text')?.before(span)
  })
}

function decorateFeatures() {
  document.querySelectorAll<HTMLImageElement>('.VPFeature .box > img.VPImage').forEach((img) => {
    if (img.dataset.decorated) return
    const src = img.getAttribute('src')
    if (!src) return
    const block = document.createElement('span')
    block.className = 'feature-icon'
    block.style.setProperty('--feature-icon', `url("${src}")`)
    img.dataset.decorated = 'true'
    img.replaceWith(block)
  })
}

export default {
  extends: DefaultTheme,
  setup() {
    const { theme } = useData()
    const route = useRoute()
    const run = () =>
      nextTick(() => {
        decorateSidebar((theme.value.sidebar as IconItem[]) ?? [])
        decorateFeatures()
      })
    onMounted(run)
    watch(() => route.path, run)
  },
} satisfies Theme
