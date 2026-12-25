import { readdirSync } from 'node:fs'
import { defineConfig } from 'vite'

// PNG opzionali che sostituiscono icone e sprite vettoriali (vedi public/assets/icons/README.md;
// per gli sprite: public/assets/sprites/<chiave>.png)
function pngAssets(folder) {
  try {
    return readdirSync(new URL(`./public/assets/${folder}/`, import.meta.url), { recursive: true })
      .map((file) => String(file).replaceAll('\\', '/'))
      .filter((file) => file.endsWith('.png'))
      .map((file) => file.slice(0, -4))
  } catch {
    return []
  }
}

// https://vite.dev/config/
export default defineConfig({
  define: {
    __ICON_ASSETS__: JSON.stringify(pngAssets('icons')),
    __SPRITE_ASSETS__: JSON.stringify(pngAssets('sprites')),
  },
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
})
