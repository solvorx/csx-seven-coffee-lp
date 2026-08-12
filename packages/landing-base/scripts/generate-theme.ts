#!/usr/bin/env tsx
/**
 * Codegen que cada app corre en `predev`/`prebuild` (equivalente al hook
 * `build:before` + `writeTokens()` del `landing-base/nuxt.config.ts` original).
 *
 * Lee client.json desde el cwd (la raíz de la app que lo corre: preview/,
 * client-kafea/, etc.) y escribe DOS archivos en su app/:
 *
 *   - theme.generated.css  → la hoja del estilo activo (glass/clay/minimal)
 *     + el :root de themeToCss(theme). Sólo viaja el CSS del estilo elegido,
 *     igual que en Nuxt: los otros dos nunca matchearían su [data-style].
 *   - fonts.generated.ts   → los loaders de next/font/google del par de
 *     fuentes elegido.
 *
 * Por qué hace falta el segundo archivo: next/font/google exige que el
 * loader se importe como identificador ESTÁTICO (`import { Inter } from
 * 'next/font/google'`) — no acepta un nombre de familia calculado en
 * runtime. La alternativa de importar los 10 pares y elegir uno en runtime
 * descargaría 15 familias en cada build para usar 2. Por eso el codegen
 * escribe el import ya resuelto para el par de ESTE cliente.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ClientSchema, FONT_PAIRS, auditContrast, themeToCss } from '../schema/theme'

const scriptDir = fileURLToPath(new URL('.', import.meta.url))
const layerDir = resolve(scriptDir, '..')

const clientJsonPath = resolve(process.cwd(), 'client.json')
const appDir = resolve(process.cwd(), 'app')

if (!existsSync(clientJsonPath)) {
  console.error(`No encuentro ${clientJsonPath}. Este script corre desde la raíz de una app (con client.json al lado de package.json).`)
  process.exit(1)
}

const client = ClientSchema.parse(JSON.parse(readFileSync(clientJsonPath, 'utf-8')))
const { theme } = client

mkdirSync(appDir, { recursive: true })

// ---------------------------------------------------------------------------
// theme.generated.css
// ---------------------------------------------------------------------------

const styleCssPath = resolve(layerDir, `styles/styles/${theme.style}.css`)
const styleCss = readFileSync(styleCssPath, 'utf-8')

writeFileSync(
  resolve(appDir, 'theme.generated.css'),
  `/* GENERADO por @tuempresa/landing-base/scripts/generate-theme.ts a partir de client.json. No editar a mano. */\n\n${styleCss}\n${themeToCss(theme)}`,
)

// Avisa, no rompe: un gris apenas fuera de rango no debería bloquear un
// deploy, pero tampoco puede pasar desapercibido.
const issues = auditContrast(theme)
if (issues.length) {
  console.warn(
    `\n  Contraste por debajo de WCAG AA en la paleta de este cliente:\n${issues
      .map((i) => `    - ${i}`)
      .join('\n')}\n`,
  )
}

// ---------------------------------------------------------------------------
// fonts.generated.ts
// ---------------------------------------------------------------------------

/**
 * Nombre de familia (el que usa Google Fonts) -> identificador exportado por
 * next/font/google. Es una tabla explícita y no un `replace(/ /g, '_')`
 * genérico a propósito: son sólo 15 familias entre los 10 pares curados de
 * FONT_PAIRS (theme.ts) y así un nombre mal generado se nota acá, en un
 * diff de una línea, no como una importación rota en build.
 */
const FONT_LOADER_NAMES: Record<string, string> = {
  Inter: 'Inter',
  'Space Grotesk': 'Space_Grotesk',
  Fraunces: 'Fraunces',
  'DM Serif Display': 'DM_Serif_Display',
  'DM Sans': 'DM_Sans',
  'Archivo Black': 'Archivo_Black',
  'IBM Plex Sans': 'IBM_Plex_Sans',
  Sora: 'Sora',
  Manrope: 'Manrope',
  'Playfair Display': 'Playfair_Display',
  'Source Sans 3': 'Source_Sans_3',
  Unbounded: 'Unbounded',
  Fredoka: 'Fredoka',
  Nunito: 'Nunito',
  'Baloo 2': 'Baloo_2',
}

const { heading, body } = FONT_PAIRS[theme.fontPairId]
const headingLoader = FONT_LOADER_NAMES[heading]
const bodyLoader = FONT_LOADER_NAMES[body]

if (!headingLoader || !bodyLoader) {
  console.error(
    `Falta el loader de next/font/google para "${heading}" o "${body}". Sumalo a FONT_LOADER_NAMES en generate-theme.ts.`,
  )
  process.exit(1)
}

// Alias siempre, aunque heading y body sean la misma familia (ej.
// 'inter-inter'): no se puede importar el mismo nombre con nombre dos veces.
writeFileSync(
  resolve(appDir, 'fonts.generated.ts'),
  `// GENERADO por @tuempresa/landing-base/scripts/generate-theme.ts a partir de client.json. No editar a mano.
import { ${headingLoader} as HeadingFont, ${bodyLoader} as BodyFont } from 'next/font/google'

export const heading = HeadingFont({ subsets: ['latin'], display: 'swap', variable: '--font-heading-src' })
export const body = BodyFont({ subsets: ['latin'], display: 'swap', variable: '--font-body-src' })
`,
)

console.log(`theme.generated.css y fonts.generated.ts escritos en ${appDir}`)
