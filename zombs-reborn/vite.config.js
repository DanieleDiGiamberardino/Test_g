import { readdirSync } from 'node:fs'
import { defineConfig } from 'vite'

// PNG opzionali che sostituiscono le icone vettoriali (vedi public/assets/icons/README.md)
function iconAssets() {
  try {
    return readdirSync(new URL('./public/assets/icons/', import.meta.url), { recursive: true })
      .map((file) => String(file).replaceAll('\\', '/'))
      .filter((file) => file.endsWith('.png'))
      .map((file) => file.slice(0, -4))
  } catch {
    return []
  }
}

// https://vite.dev/config/
export default defineConfig({
  define: { __ICON_ASSETS__: JSON.stringify(iconAssets()) },
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
})
