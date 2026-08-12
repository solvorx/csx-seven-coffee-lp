#!/usr/bin/env tsx
/**
 * Audita un client.json antes de publicarlo.
 *
 *   npm run check                # audita preview/
 *   npm run check client-kafea   # audita ese cliente
 *
 * Hace dos cosas, y la primera importa tanto como la segunda:
 *
 * 1. `ClientSchema.parse()` — valida la FORMA del client.json. Desde que la
 *    creación de landings la hace el agente escribiendo el archivo a mano (ver
 *    .agents/skills/crear-landing/), este parse es la única red que atrapa un
 *    `type` inexistente, un icono fuera del set o un campo faltante. Sin él,
 *    el primer aviso llegaría recién en el build de Next, con un stack trace
 *    que no menciona client.json.
 * 2. La auditoría de contraste en sí. El build ya avisa, pero avisa entre cien
 *    líneas de log. Esto da el detalle completo por stop del gradiente y
 *    verifica también la ruta de accesibilidad (superficie opaca de
 *    reemplazo), que es la que más fácil se rompe sin que nadie la mire.
 */
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ClientSchema, composite, contrastRatio, themeToCss } from '../schema/theme'
import { STYLE_REGISTRY } from '../schema/styles'

const repoRoot = resolve(fileURLToPath(new URL('.', import.meta.url)), '../..')
const target = process.argv[2] ?? 'preview'

// Se resuelve contra el cwd primero (lo normal: `npm run check` desde la raíz)
// y contra la raíz del repo después, para que el comando funcione igual si lo
// corrés parado dentro de preview/ o de un client-*/.
const clientPath = [
  resolve(process.cwd(), target, 'client.json'),
  resolve(repoRoot, target, 'client.json'),
].find(existsSync)

if (!clientPath) {
  console.error(`No encuentro client.json para "${target}".

  npm run check                # preview/
  npm run check client-kafea   # un cliente
`)
  process.exit(1)
}

// Si esto tira, el error de Zod ya dice qué campo y con qué ruta. No lo
// envolvemos: el detalle de Zod es más útil que cualquier mensaje propio.
const client = ClientSchema.parse(JSON.parse(readFileSync(clientPath, 'utf-8')))
const { theme } = client
const style = STYLE_REGISTRY[theme.style as keyof typeof STYLE_REGISTRY]

const MIN = 4.5
let failures = 0

function row(label: string, ratio: number) {
  const pass = ratio >= MIN
  if (!pass) failures++
  console.log(`  ${pass ? '✓' : '✗'} ${label.padEnd(38)} ${ratio.toFixed(2)}:1`)
}

console.log(`\n${clientPath}`)
console.log(`estilo: ${theme.style}   secciones: ${theme.sections.length}\n`)

// El refine de ThemeSchema garantiza gradient cuando el estilo usa vidrio.
if (style.glass && theme.colors.gradient) {
  const alpha = style.glass.surfaceAlpha

  for (const [i, stop] of theme.colors.gradient.entries()) {
    const glass = composite(theme.colors.surface, stop, alpha)
    console.log(`stop ${i + 1}  ${stop}  →  vidrio ${glass}`)
    row('texto sobre vidrio', contrastRatio(theme.colors.text, glass))
    row('texto atenuado sobre vidrio', contrastRatio(theme.colors.muted, glass))
    row('texto directo sobre el gradiente', contrastRatio(theme.colors.text, stop))
    console.log('')
  }

  // Sin backdrop-filter o con prefers-reduced-transparency las superficies se
  // vuelven opacas. Es la rama que existe por accesibilidad: si acá el texto
  // no se lee, el efecto le falla justo a quien más lo necesita.
  const fallback = themeToCss(theme).match(/--glass-surface-solid:\s*([^;]+);/)?.[1]?.trim()
  if (fallback) {
    console.log(`superficie opaca de reemplazo  ${fallback}`)
    row('texto', contrastRatio(theme.colors.text, fallback))
    row('texto atenuado', contrastRatio(theme.colors.muted, fallback))
    console.log('')
  }
} else {
  console.log('superficies sólidas')
  row('texto sobre fondo', contrastRatio(theme.colors.text, theme.colors.bg))
  row('texto sobre superficie', contrastRatio(theme.colors.text, theme.colors.surface))
  row('texto atenuado sobre fondo', contrastRatio(theme.colors.muted, theme.colors.bg))
  console.log('')
}

console.log('botones')
const onPrimary = themeToCss(theme).match(/--c-on-primary:\s*([^;]+);/)![1]!.trim()
row('texto sobre el color primario', contrastRatio(onPrimary, theme.colors.primary))

console.log(
  failures
    ? `\n${failures} par(es) por debajo de WCAG AA. Ajustá la paleta antes de publicar.\n`
    : '\nTodo pasa WCAG AA.\n',
)

process.exit(failures ? 1 : 0)
