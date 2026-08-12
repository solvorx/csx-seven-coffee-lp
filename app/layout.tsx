import type { Metadata } from 'next'
import { Bodoni_Moda } from 'next/font/google'
import type { Client } from '@tuempresa/landing-base/schema/theme'
import ScrollReveal from '@tuempresa/landing-base/components/ScrollReveal'
import '@tuempresa/landing-base/styles/index.css'
// Generado por `predev`/`prebuild` a partir de client.json. No se versiona.
import './theme.generated.css'
// Hoja de marca: va DESPUÉS del theme generado (ver AGENTS.md, invariante 4).
import '../styles/marca.css'
import { heading, body } from './fonts.generated'
import rawClient from '../client.json'
import { SITE_URL } from '../site.config'

const client = rawClient as unknown as Client

/*
 * La Didone del logo, sólo para el nombre en el header (ver styles/marca.css).
 *
 * Va acá y no en fonts.generated.ts porque el codegen emite el PAR del tema a
 * partir de `fontPairId`, que es un enum cerrado: esto es una tercera fuente
 * puntual de este cliente, no un par nuevo del sistema.
 *
 * Se carga con next/font/google, igual que el par del tema, para que quede
 * self-hosteada: un @import a fonts.googleapis.com desde el CSS agregaría un
 * request bloqueante y tiraría abajo la garantía de CLS = 0.
 */
const marca = Bodoni_Moda({
  subsets: ['latin'],
  variable: '--font-marca',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: client.seo.title,
  description: client.seo.description,
  openGraph: {
    title: client.seo.title,
    description: client.seo.description,
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es"
      data-style={client.theme.style}
      // Engancha marca.css: le da a sus reglas una especificidad que le gana
      // al default del sistema sin depender del orden de carga.
      data-brand="seven-coffee"
      className={`${heading.variable} ${body.variable} ${marca.variable}`}
    >
      <body>
        {children}
        <ScrollReveal />
      </body>
    </html>
  )
}
