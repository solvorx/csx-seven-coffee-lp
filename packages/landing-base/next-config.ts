import fs from 'fs'
import path from 'path'
import type { NextConfig } from 'next'

/**
 * Equivalente al `extends: ['../landing-base']` de Nuxt.
 *
 * Next no tiene Layers: cada cliente es una app Next normal que importa
 * @tuempresa/landing-base como paquete de workspace. Dos cosas hacen falta
 * para que eso funcione:
 *
 * - transpilePackages: el paquete se publica como fuente TS/TSX sin build
 *   propio (igual que el layer de Nuxt, que tampoco se compilaba aparte).
 *   Sin esto, Next no transpila código de node_modules y falla en el JSX.
 * - output: 'export' — equivalente a `nitro.prerender` en el nuxt.config
 *   original (crawlLinks + routes: ['/']): cada landing es estática, sin
 *   servidor detrás, así que se exporta a HTML/CSS/JS en build time.
 *
 * `config` permite que cada cliente agregue lo suyo (site url, etc.) sin
 * pisar estos dos campos.
 */
export function withLanding(config: NextConfig = {}): NextConfig {
  const cwd = process.cwd()
  const hasLocalNext = fs.existsSync(path.resolve(cwd, 'node_modules/next'))
  const monorepoRoot = hasLocalNext ? cwd : path.resolve(cwd, '..')
  return {
    ...config,
    turbopack: {
      root: monorepoRoot,
      ...config.turbopack,
    },
    transpilePackages: ['@tuempresa/landing-base', ...(config.transpilePackages ?? [])],
    output: config.output ?? 'export',
    /*
     * Sin esto el export escribe `catalogo.html` en la raíz de out/, pero los
     * links a páginas extra son `/catalogo/` (así los arma SiteHeader). Netlify
     * y Cloudflare resuelven esa diferencia solos; un nginx o un bucket S3
     * plano no: buscan `catalogo/index.html` y devuelven 404.
     *
     * Con trailingSlash el export emite `catalogo/index.html`, que sirve
     * cualquier host estático sin configuración. Para un cliente de una sola
     * página no cambia nada: `/` sigue siendo index.html.
     */
    trailingSlash: config.trailingSlash ?? true,
    images: {
      // output: 'export' no admite el optimizador de imágenes de Next (necesita
      // un servidor corriendo). Las fotos ya vienen optimizadas a mano (ver
      // README, sección client-kafea) así que no se pierde nada relevante.
      unoptimized: true,
      ...config.images,
    },
  }
}
