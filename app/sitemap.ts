import type { MetadataRoute } from 'next'
import { SITE_URL } from '../site.config'

// Requerido por `output: 'export'`: sitemap.ts/robots.ts son Route Handlers
// y el export estático necesita saber que no dependen de nada dinámico.
export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_URL, lastModified: new Date() }]
}
