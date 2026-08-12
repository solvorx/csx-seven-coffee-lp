import type { ReactNode } from 'react'
import type { Client, SectionConfig } from '../schema/theme'
import { SECTION_NAV_LABELS, sectionAnchorId } from '../schema/theme'
import { STYLE_REGISTRY, type StyleId } from '../schema/styles'
import { registry } from './registry'
import SiteHeader from './SiteHeader'
import StyleBackdrop from './StyleBackdrop'
import { FaqJsonLd, LocalBusinessJsonLd } from './JsonLd'

/**
 * Equivalente a landing-base/app/pages/index.vue: recorre
 * `client.theme.sections` contra el registry y arma la página. `children` es
 * el mismo mecanismo que en Nuxt resolvía el override de layer — acá, en vez
 * de que cada cliente reemplace un archivo entero, simplemente compone
 * <Landing> con su decorado propio (ver client-kafea/app/page.tsx).
 */
export default function Landing({
  client,
  sections,
  currentSlug,
  children,
}: {
  client: Client
  /**
   * Qué renderizar. Por defecto el home (`theme.sections`); una página de
   * `client.pages` pasa las suyas. El resto — header, backdrop, JSON-LD —
   * es idéntico en todas: por eso la página extra reusa este componente en
   * vez de duplicar el armado.
   */
  sections?: SectionConfig[]
  /** Slug de la página actual, para marcar el link activo en el header. */
  currentSlug?: string
  children?: ReactNode
}) {
  const style = STYLE_REGISTRY[client.theme.style as StyleId]
  const list = sections ?? client.theme.sections

  const faqSection = list.find(
    (s): s is Extract<typeof s, { type: 'faq.accordion' }> => s.type === 'faq.accordion',
  )

  /*
   * La nav del header se arma de una de dos formas, nunca de las dos:
   * un sitio de varias páginas navega por página (client.pages) y uno de una
   * sola navega por sección. Mezclarlas duplicaría entradas — client-pc-gear
   * tiene la página /catalogo y además una sección catalog.grid en el home —
   * y pondría dos clases de link con la misma pinta al lado.
   */
  const anchors = new Map<number, string>()
  if (!client.pages?.length) {
    const usados = new Set<string>()
    list.forEach((section, i) => {
      const id = sectionAnchorId(section.type)
      if (!SECTION_NAV_LABELS[section.type] || usados.has(id)) return
      usados.add(id)
      anchors.set(i, id)
    })
  }

  const sectionNav = [...anchors].map(([i, id]) => ({
    id,
    label: SECTION_NAV_LABELS[list[i].type] as string,
  }))

  return (
    <div>
      {style.backdrop && <StyleBackdrop />}
      {children}

      <SiteHeader
        name={client.business.name}
        logo={client.business.logo}
        logoIsWordmark={client.business.logoIsWordmark}
        pages={client.pages}
        currentSlug={currentSlug}
        sectionNav={sectionNav}
        social={client.business.social}
      />

      <main className={style.shell ? 'glass-shell' : undefined}>
        {list.map((section, i) => {
          // Mismo patrón que el `:is="registry[section.type]"` del Vue
          // original: un mapa type -> componente resuelto en runtime pierde
          // la unión discriminada de TypeScript en el spread de props, así
          // que hay que ensanchar el tipo acá, no en el registry ni en los
          // componentes (esos sí quedan completamente tipados).
          const Section = registry[section.type] as React.ComponentType<any>
          const anchor = anchors.get(i)

          // Los dos CTA ya renderizan id="contacto" adentro del <section>.
          // Envolverlos también acá dejaría dos elementos con el mismo id,
          // que es HTML inválido y rompe el salto del link.
          const loPoneElComponente =
            section.type === 'cta.simple' || section.type === 'cta.split'

          if (!anchor || loPoneElComponente) return <Section key={i} {...section.props} />

          // Envoltorio en flujo normal, sin estilos propios: <main> no es flex
          // ni grid y ninguna regla del sistema selecciona por hijo directo o
          // por posición, así que no cambia el layout de la sección.
          return (
            <div key={i} id={anchor} className="section-anchor">
              <Section {...section.props} />
            </div>
          )
        })}
      </main>

      <LocalBusinessJsonLd
        name={client.business.name}
        address={client.business.address}
        telephone={client.business.phone}
      />
      {faqSection && <FaqJsonLd items={faqSection.props.items} />}
    </div>
  )
}
