import { z } from 'zod'
import { ICON_NAMES } from './icons'
import { STYLES, STYLE_REGISTRY, type StyleId } from './styles'

const hex = z.string().regex(/^#[0-9a-f]{6}$/i, 'debe ser un color hex de 6 dígitos')

/**
 * Pares de Google Fonts curados a mano. El modelo elige un id, nunca inventa nombres:
 * "Neue Haas Grotesk" no existe en Google Fonts y rompería @nuxt/fonts.
 */
export const FONT_PAIRS = {
  'inter-inter': { heading: 'Inter', body: 'Inter' },
  'space-inter': { heading: 'Space Grotesk', body: 'Inter' },
  'fraunces-inter': { heading: 'Fraunces', body: 'Inter' },
  'dm-dm': { heading: 'DM Serif Display', body: 'DM Sans' },
  'archivo-ibm': { heading: 'Archivo Black', body: 'IBM Plex Sans' },
  'sora-manrope': { heading: 'Sora', body: 'Manrope' },
  'playfair-source': { heading: 'Playfair Display', body: 'Source Sans 3' },
  'unbounded-inter': { heading: 'Unbounded', body: 'Inter' },
  // Pares redondeados y amigables, validados contra la base de ui-ux-pro-max.
  'fredoka-nunito': { heading: 'Fredoka', body: 'Nunito' },
  'baloo-dm': { heading: 'Baloo 2', body: 'DM Sans' },
} as const

export const FONT_PAIR_IDS = Object.keys(FONT_PAIRS) as [
  keyof typeof FONT_PAIRS,
  ...(keyof typeof FONT_PAIRS)[],
]

// radius y sombra ya no viven acá: los define el estilo (schema/styles.ts).
// Dejarlos en manos de la IA permitía pedir radius 0px sobre un estilo glass,
// que lo destruye.
export const DENSITY_VALUES = ['tight', 'normal', 'airy'] as const

/** Cada tipo debe existir en app/utils/registry.ts */
export const SECTION_TYPES = [
  'hero.centered',
  'hero.split',
  'hero.fullbleed',
  'proof.bar',
  'features.grid',
  'features.list',
  'steps.timeline',
  'menu.categories',
  'catalog.grid',
  'gallery.grid',
  'map.embed',
  'testimonials.grid',
  'pricing.cards',
  'faq.accordion',
  'cta.simple',
  'cta.split',
  'footer.simple',
] as const

/**
 * Qué secciones aparecen en la nav del header, y con qué palabra.
 *
 * El mapa es fijo a propósito: son etiquetas de navegación, no títulos. El
 * `title` de la sección ("Qué encontrás en Lina") es una frase que funciona
 * como encabezado y no como link, y dejarla elegir por cliente terminaría en
 * navs de cinco palabras por ítem. Las que no están acá no navegan: el hero y
 * la franja de números no son destinos, y `features`/`steps` no tienen una
 * palabra corta que sirva para todos los rubros.
 *
 * El orden lo da la página, no este objeto.
 */
export const SECTION_NAV_LABELS: Partial<Record<(typeof SECTION_TYPES)[number], string>> = {
  'menu.categories': 'Carta',
  'catalog.grid': 'Catálogo',
  'gallery.grid': 'Galería',
  'map.embed': 'Ubicación',
  'testimonials.grid': 'Opiniones',
  'pricing.cards': 'Precios',
  'faq.accordion': 'Preguntas',
  'cta.simple': 'Contacto',
  'cta.split': 'Contacto',
}

/**
 * Ancla de una sección. Los dos CTA ya renderizan id="contacto" desde antes,
 * así que se respeta ese id en vez de emitir uno nuevo que dejaría el
 * original huérfano.
 */
export function sectionAnchorId(type: (typeof SECTION_TYPES)[number]): string {
  if (type === 'cta.simple' || type === 'cta.split') return 'contacto'
  return type.split('.')[0]
}

/** Tipos que la IA puede elegir. El footer no está: se arma con los datos del negocio. */
export const AI_SECTION_TYPES = SECTION_TYPES.filter(
  (t) => t !== 'footer.simple',
) as unknown as readonly Exclude<(typeof SECTION_TYPES)[number], 'footer.simple'>[]

const IconEnum = z.enum(ICON_NAMES)

const HeroProps = z.object({
  eyebrow: z.string(),
  title: z.string(),
  /**
   * Segunda línea del título, en el color primario y a mayor escala.
   * Es el gesto tipográfico que carga la personalidad de la página:
   * sin esto todos los heros se leen igual aunque cambien los colores.
   */
  titleAccent: z.string().optional(),
  subtitle: z.string(),
  ctaLabel: z.string(),
  ctaHref: z.string(),
  /** Micro-prueba social bajo el CTA: "+400 baristas formados". */
  proofLine: z.string().optional(),
  image: z.string().optional(),
  imageAlt: z.string().optional(),
})

const ProofProps = z.object({
  items: z.array(z.object({ value: z.string(), label: z.string() })),
})

const FeaturesProps = z.object({
  title: z.string(),
  items: z.array(
    z.object({ icon: IconEnum, title: z.string(), description: z.string() }),
  ),
})

const StepsProps = z.object({
  title: z.string(),
  items: z.array(z.object({ title: z.string(), description: z.string() })),
})

const TestimonialsProps = z.object({
  title: z.string(),
  items: z.array(
    z.object({
      quote: z.string(),
      name: z.string(),
      role: z.string(),
      rating: z.number().min(1).max(5),
    }),
  ),
})

const PricingProps = z.object({
  title: z.string(),
  plans: z.array(
    z.object({
      name: z.string(),
      price: z.string(),
      period: z.string(),
      description: z.string(),
      features: z.array(z.string()),
      ctaLabel: z.string(),
      ctaHref: z.string(),
      highlighted: z.boolean(),
    }),
  ),
})

/**
 * La carta. Es curada, no exhaustiva: unas pocas categorías con los ítems
 * representativos de cada una, no el PDF entero volcado en la landing.
 */
const MenuProps = z.object({
  title: z.string(),
  subtitle: z.string().optional(),
  /** Aclaración al pie de la sección ("precios sujetos a cambio", etc.). */
  note: z.string().optional(),
  categories: z.array(
    z.object({
      name: z.string(),
      /**
       * Ruta a una ilustración de la categoría. Opcional, pero conviene que
       * la tengan todas o ninguna: una grilla donde la mitad de las tarjetas
       * tiene dibujo y la otra mitad no se lee como un error, no como diseño.
       */
      icon: z.string().optional(),
      items: z.array(
        z.object({
          name: z.string(),
          description: z.string().optional(),
          price: z.string(),
        }),
      ),
    }),
  ),
})

/**
 * Grilla de rubros o productos. Nació para una tienda de insumos informáticos,
 * que necesita mostrar 8-12 categorías de un vistazo y mandar cada una a
 * consultar por WhatsApp.
 *
 * Se diferencia de features.* en tres cosas: la grilla es densa (hasta 4
 * columnas, no 3), cada ítem puede ser un link propio, y está pensada para
 * ocupar una página entera además de aparecer recortada en el home.
 *
 * A propósito NO tiene campo de imagen todavía: sin fotos reales de producto
 * la grilla se resuelve con el set de iconos, y así el componente se queda
 * como Server Component. Sumar `image` obliga al patrón defensivo de imágenes
 * ('use client' + chequear naturalWidth al montar, ver HeroSplit) — vale la
 * pena sólo cuando haya fotos de verdad que mostrar.
 */
const CatalogProps = z.object({
  title: z.string(),
  subtitle: z.string().optional(),
  /** Aclaración al pie ("consultá stock antes de venir", etc.). */
  note: z.string().optional(),
  /**
   * CTA de la sección entera, debajo de la grilla. Existe para el patrón
   * "destacados en el home → catálogo completo": sin esto, una grilla
   * recortada no tiene cómo mandar a la página que la completa.
   */
  ctaLabel: z.string().optional(),
  ctaHref: z.string().optional(),
  items: z.array(
    z.object({
      icon: IconEnum,
      name: z.string(),
      description: z.string().optional(),
      /** Precio textual, tal cual lo maneja el local. Opcional: muchos rubros se cotizan. */
      price: z.string().optional(),
      /** Destino propio del ítem. Sin esto la tarjeta no es clickeable. */
      href: z.string().optional(),
    }),
  ),
})

/** Tira de fotos. Cada imagen se oculta sola si el archivo no existe (ver GalleryGrid.vue). */
const GalleryProps = z.object({
  title: z.string().optional(),
  images: z.array(z.object({ src: z.string(), alt: z.string() })),
})

const MapProps = z.object({
  title: z.string().optional(),
  /**
   * URL del embed de Google Maps. Es un **dato duro**: sale del Paso 0, con
   * las coordenadas o el nombre verificados de la ficha, nunca de memoria.
   *
   * El regex no es decoración: un `src` de iframe es la única parte del
   * client.json que le entrega la pantalla del visitante a un tercero. Acotarlo
   * a los dos endpoints de embed de Google evita que un dato mal copiado
   * termine incrustando cualquier otra cosa en el sitio de un cliente.
   */
  embedUrl: z
    .string()
    .regex(
      /^https:\/\/(www\.google\.com\/maps\/embed\?|maps\.google\.com\/maps\?)/,
      'debe ser una URL de embed de Google Maps',
    ),
  /** Nombre accesible del iframe. Un <iframe> sin title es una caja muda. */
  label: z.string(),
  address: z.string().optional(),
  ctaLabel: z.string().optional(),
  ctaHref: z.string().optional(),
})

const FaqProps = z.object({
  title: z.string(),
  items: z.array(z.object({ question: z.string(), answer: z.string() })),
})

const CtaProps = z.object({
  title: z.string(),
  subtitle: z.string(),
  ctaLabel: z.string(),
  ctaHref: z.string(),
  /**
   * Horario día por día, para negocios con local a la calle. Es el dato que
   * más se busca en la landing de un café o un comercio, y repetirlo en prosa
   * ("de lunes a sábado desde las 7") obliga a leer una frase para responder
   * una pregunta que es una tabla.
   *
   * Opcional a propósito: los clientes que cerraban con un CTA a secas siguen
   * validando y renderizando exactamente igual.
   */
  hours: z.array(z.object({ day: z.string(), time: z.string() })).optional(),
  /** Aclaración al pie del horario ("puede variar en feriados"). */
  hoursNote: z.string().optional(),
})

const FooterProps = z.object({
  businessName: z.string(),
  phone: z.string().optional(),
  address: z.string().optional(),
})

export const SectionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('hero.centered'), props: HeroProps }),
  z.object({ type: z.literal('hero.split'), props: HeroProps }),
  z.object({ type: z.literal('hero.fullbleed'), props: HeroProps }),
  z.object({ type: z.literal('proof.bar'), props: ProofProps }),
  z.object({ type: z.literal('features.grid'), props: FeaturesProps }),
  z.object({ type: z.literal('features.list'), props: FeaturesProps }),
  z.object({ type: z.literal('steps.timeline'), props: StepsProps }),
  z.object({ type: z.literal('menu.categories'), props: MenuProps }),
  z.object({ type: z.literal('catalog.grid'), props: CatalogProps }),
  z.object({ type: z.literal('gallery.grid'), props: GalleryProps }),
  z.object({ type: z.literal('map.embed'), props: MapProps }),
  z.object({ type: z.literal('testimonials.grid'), props: TestimonialsProps }),
  z.object({ type: z.literal('pricing.cards'), props: PricingProps }),
  z.object({ type: z.literal('faq.accordion'), props: FaqProps }),
  z.object({ type: z.literal('cta.simple'), props: CtaProps }),
  z.object({ type: z.literal('cta.split'), props: CtaProps }),
  z.object({ type: z.literal('footer.simple'), props: FooterProps }),
])

export const ThemeSchema = z
  .object({
    /**
     * El estilo base. Define geometría, superficies y fondo (ver schema/styles.ts).
     * A diferencia del viejo `archetype` — que se escribía en el HTML y no cambiaba
     * nada — cada estilo acá tiene su hoja de CSS y se ve distinto de verdad.
     */
    style: z.enum(STYLES),
    colors: z.object({
      bg: hex,
      surface: hex,
      primary: hex,
      text: hex,
      muted: hex,
      /**
       * Stops de la malla de gradiente del fondo. Sólo lo usan los estilos con
       * vidrio (backdrop de verdad detrás para desenfocar): opcional acá para
       * no obligar a un estilo de superficies sólidas, como clay, a cargar con
       * 3 colores que nunca se van a pintar.
       */
      gradient: z.tuple([hex, hex, hex]).optional(),
    }),
    fontPairId: z.enum(FONT_PAIR_IDS),
    density: z.enum(DENSITY_VALUES),
    sections: z.array(SectionSchema).min(4),
  })
  .refine(
    (t) => !STYLE_REGISTRY[t.style as StyleId].glass || !!t.colors.gradient,
    {
      message: 'Este estilo usa vidrio y necesita colors.gradient (3 stops) para el fondo.',
      path: ['colors', 'gradient'],
    },
  )

/**
 * Una página además del home.
 *
 * El home sigue viviendo en `theme.sections` y no se tocó: este campo es
 * aditivo a propósito, para que los client.json que ya existen (preview,
 * kafea) sigan validando sin cambios. Un cliente sin `pages` se comporta
 * exactamente como antes — una sola página, una sola ruta.
 *
 * El slug es el segmento de URL (`catalogo` → `/catalogo/`). Las páginas se
 * vuelven rutas reales vía `app/[slug]/page.tsx` + `generateStaticParams()`,
 * así que `output: 'export'` las prerenderiza todas sin config extra.
 */
export const PageSchema = z.object({
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'kebab-case, sin barras ni acentos'),
  /** Texto del link en el header. */
  navLabel: z.string(),
  seo: z.object({ title: z.string(), description: z.string() }),
  sections: z.array(SectionSchema).min(1),
})

/** Lo que vive en client.json, en la raíz de cada proyecto de cliente. */
export const ClientSchema = z.object({
  theme: ThemeSchema,
  /** Páginas extra. Omitido = landing de una sola página, el caso normal. */
  pages: z.array(PageSchema).optional(),
  seo: z.object({ title: z.string(), description: z.string() }),
  business: z.object({
    name: z.string(),
    phone: z.string().optional(),
    address: z.string().optional(),
    /** Ruta del logo (ej: "/logo.svg"). Sin esto, el header muestra sólo el nombre. */
    logo: z.string().optional(),
    /**
     * El logo ya trae el nombre escrito (es un logotipo, no un símbolo). Con
     * esto el header muestra la marca sola en vez de repetirla al lado en
     * texto — "LINA" seguido de "Lina" se lee como un error.
     *
     * No borres `business.name` para conseguir lo mismo: ese campo también es
     * el `alt` del logo y el `name` del JSON-LD de LocalBusiness. Vaciarlo
     * deja la imagen sin texto alternativo y al negocio sin nombre en los
     * datos estructurados; acá se sigue usando para las dos cosas.
     */
    logoIsWordmark: z.boolean().optional(),
    /**
     * Red principal, para el link del header. Una sola y a propósito: una
     * fila de seis iconos en el header es una fila de seis salidas del sitio.
     * `network` es enum cerrado porque de ahí sale el icono.
     */
    social: z
      .object({
        network: z.enum(['instagram', 'facebook', 'whatsapp']),
        href: z.string(),
      })
      .optional(),
  }),
})

export type Theme = z.infer<typeof ThemeSchema>
export type Client = z.infer<typeof ClientSchema>
export type SectionConfig = z.infer<typeof SectionSchema>
export type PageConfig = z.infer<typeof PageSchema>

// ---------------------------------------------------------------------------
// Contraste
// ---------------------------------------------------------------------------

/** Los 3 canales de un hex, en 0..255. */
function channels(hexColor: string): [number, number, number] {
  return [1, 3, 5].map((i) => parseInt(hexColor.slice(i, i + 2), 16)) as [
    number,
    number,
    number,
  ]
}

function toHex(rgb: [number, number, number]): string {
  return `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`
}

/** Luminancia relativa según WCAG 2.1. */
function luminance(hexColor: string): number {
  const linear = channels(hexColor).map((c) => {
    const v = c / 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * linear[0]! + 0.7152 * linear[1]! + 0.0722 * linear[2]!
}

/**
 * Compone una capa translúcida sobre un fondo y devuelve el color resultante.
 *
 * Es lo que hace el navegador al pintar una superficie de vidrio: el color que
 * el ojo ve NO es el de la superficie, es la mezcla con lo que hay detrás.
 * Sin esto, auditar una superficie glass contra su hex nominal da un resultado
 * que no corresponde a ningún píxel de la pantalla.
 */
export function composite(
  layer: string,
  backdrop: string,
  alpha: number,
): string {
  const [lr, lg, lb] = channels(layer)
  const [br, bg, bb] = channels(backdrop)
  return toHex([
    lr * alpha + br * (1 - alpha),
    lg * alpha + bg * (1 - alpha),
    lb * alpha + bb * (1 - alpha),
  ])
}

/** Ratio de contraste WCAG entre dos colores. 4.5 es el mínimo para texto normal. */
export function contrastRatio(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light! + 0.05) / (dark! + 0.05)
}

/**
 * Elige el color de texto que va ENCIMA del primary.
 *
 * Antes el botón usaba `color: var(--c-bg)`, que asumía que el fondo de la
 * página contrastaba con el primary — falso en cuanto el primary es claro
 * (un amarillo con texto blanco encima es ilegible). Acá se elige por
 * medición, no por suposición.
 */
export function onColor(background: string): string {
  return contrastRatio('#FFFFFF', background) >= contrastRatio('#111111', background)
    ? '#FFFFFF'
    : '#111111'
}

const DENSITY_PADDING: Record<(typeof DENSITY_VALUES)[number], string> = {
  tight: '3rem',
  normal: '5rem',
  airy: '7rem',
}

/**
 * Color sólido que reemplaza al vidrio cuando no hay backdrop-filter o el
 * usuario pidió menos transparencia.
 *
 * Tiene que ser el color que el vidrio YA APARENTA tener — es decir, la
 * superficie compuesta sobre el gradiente — y no la superficie mezclada con el
 * fondo de página. Esa segunda opción parece razonable y es una trampa: con un
 * fondo de página claro devuelve un color casi blanco, y como el texto de una
 * paleta glass suele ser blanco, el resultado es invisible. Justo en la rama
 * que existe para accesibilidad.
 *
 * Se compone sobre el stop MÁS CLARO del gradiente: ese es el peor caso de
 * contraste, y es exactamente el que auditContrast ya verificó.
 */
function glassFallback(theme: Theme): string {
  const style = STYLE_REGISTRY[theme.style as StyleId]
  // El refine de ThemeSchema garantiza gradient cuando el estilo usa vidrio.
  if (!style.glass || !theme.colors.gradient) return theme.colors.surface

  const lightestStop = [...theme.colors.gradient].sort(
    (a, b) => luminance(b) - luminance(a),
  )[0]!

  return composite(theme.colors.surface, lightestStop, style.glass.surfaceAlpha)
}

/**
 * Convierte un Theme validado en CSS variables de :root.
 * Se corre en build time (ver landing-base/scripts/generate-theme.ts) para que
 * next/font/google pueda self-hostear las fuentes con CLS = 0.
 *
 * A diferencia del proyecto Nuxt, acá NO se emite el nombre de familia
 * literal: next/font/google exige el loader como import estático, así que el
 * nombre real de la fuente lo resuelve fonts.generated.ts (ver ese codegen).
 * --font-heading-src / --font-body-src las define la clase que next/font
 * agrega al <html> — de ahí toman su valor las variables de abajo.
 */
export function themeToCss(theme: Theme): string {
  const { bg, surface, primary, text, muted, gradient } = theme.colors
  const style = STYLE_REGISTRY[theme.style as StyleId]
  const isDark = luminance(bg) < 0.35

  const glassTokens = style.glass
    ? `
  --glass-blur: ${style.glass.blur};
  --glass-alpha: ${style.glass.surfaceAlpha};
  --glass-border-alpha: ${style.glass.borderAlpha};
  /* La superficie de vidrio se construye sobre el color de superficie del tema,
     no sobre blanco fijo: así una paleta oscura da vidrio ahumado y no lechoso. */
  --glass-surface: color-mix(in srgb, ${surface} calc(var(--glass-alpha) * 100%), transparent);
  --glass-surface-solid: ${glassFallback(theme)};
  --glass-border: color-mix(in srgb, ${text} calc(var(--glass-border-alpha) * 100%), transparent);
`
    : ''

  // Sólo se emiten si el theme trae gradient: un estilo de superficies sólidas
  // (clay) no lo necesita, y no tiene sentido pintar variables muertas.
  const gradTokens = gradient
    ? `
  --grad-1: ${gradient[0]};
  --grad-2: ${gradient[1]};
  --grad-3: ${gradient[2]};
`
    : ''

  return `:root {
  --c-bg: ${bg};
  --c-surface: ${surface};
  --c-primary: ${primary};
  --c-text: ${text};
  --c-muted: ${muted};
  --c-on-primary: ${onColor(primary)};
  --c-border: color-mix(in srgb, var(--c-text) 14%, transparent);
${gradTokens}
  --font-heading: var(--font-heading-src), system-ui, sans-serif;
  --font-body: var(--font-body-src), system-ui, sans-serif;

  --radius: ${style.radius};
  --border-w: ${style.borderWidth};
  --shadow: ${style.shadow};
  --space-section: ${DENSITY_PADDING[theme.density]};
${glassTokens}
  color-scheme: ${isDark ? 'dark' : 'light'};
}
`
}

/**
 * Chequea los pares de color que realmente se renderizan juntos.
 *
 * En estilos con superficies translúcidas no alcanza con comparar el texto
 * contra el hex de la superficie: ese color no se pinta en ningún lado. Lo que
 * el ojo ve es la superficie compuesta sobre lo que haya detrás — y detrás hay
 * un gradiente, así que el contraste cambia a lo largo de la misma tarjeta.
 * Por eso se evalúa contra cada stop y se reporta el PEOR caso: aprobar por el
 * promedio dejaría pasar una zona ilegible.
 *
 * Avisa por consola, no rompe el build: un gris apenas fuera de rango no
 * debería bloquear un deploy.
 */
export function auditContrast(theme: Theme): string[] {
  const { bg, surface, primary, text, muted, gradient } = theme.colors
  const style = STYLE_REGISTRY[theme.style as StyleId]

  const checks: [string, number][] = [
    ['texto sobre el color primario', contrastRatio(onColor(primary), primary)],
  ]

  // El refine de ThemeSchema garantiza gradient cuando el estilo usa vidrio.
  if (style.glass && gradient) {
    const { surfaceAlpha } = style.glass

    /*
     * Qué puede quedar detrás del texto.
     *
     * Con shell, el panel de gradiente está recortado al mismo margen que el
     * contenido, así que TODO el texto cae sobre algún stop y `bg` sólo se ve
     * en el borde exterior, donde no hay nada escrito. Incluirlo ahí sería una
     * falsa alarma que empuja a arruinar el color de página para conformar a un
     * chequeo que no corresponde.
     * Sin shell, en cambio, `bg` sí es fondo de texto y hay que auditarlo.
     */
    const backdrops: [string, string][] = [
      ['stop 1 del gradiente', gradient[0]],
      ['stop 2 del gradiente', gradient[1]],
      ['stop 3 del gradiente', gradient[2]],
      ...(style.shell ? [] : ([['fondo de página', bg]] as [string, string][])),
    ]

    for (const [label, behind] of backdrops) {
      const effective = composite(surface, behind, surfaceAlpha)
      checks.push([`texto sobre vidrio contra ${label}`, contrastRatio(text, effective)])
      checks.push([
        `texto atenuado sobre vidrio contra ${label}`,
        contrastRatio(muted, effective),
      ])
      // El texto del hero cae directo sobre el gradiente, sin vidrio de por medio.
      checks.push([`texto directo sobre ${label}`, contrastRatio(text, behind)])
    }
  } else {
    checks.push(
      ['texto sobre fondo', contrastRatio(text, bg)],
      ['texto sobre superficie', contrastRatio(text, surface)],
      ['texto atenuado sobre fondo', contrastRatio(muted, bg)],
    )
  }

  return checks
    .filter(([, ratio]) => ratio < 4.5)
    .map(([label, ratio]) => `${label}: ${ratio.toFixed(2)}:1 (mínimo 4.5:1)`)
}
