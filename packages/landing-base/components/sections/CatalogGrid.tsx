import type { IconName } from '../../schema/icons'
import Icon from '../Icon'

type CatalogItem = {
  icon: IconName
  name: string
  description?: string
  price?: string
  href?: string
}

/**
 * Grilla densa de rubros o productos.
 *
 * Cada ítem es una `.card` para que los estilos lo re-skineen sin saber que
 * esta sección existe, y para que ScrollReveal lo tome por su lista de
 * selectores sin tocarla (ver ScrollReveal.tsx: `.card` ya está ahí).
 *
 * El ítem se renderiza como <a> sólo si trae href. Un <a> sin destino es un
 * control que el lector de pantalla anuncia como link y no lleva a ningún
 * lado; cuando no hay destino es un <article> y se acabó.
 */
export default function CatalogGrid({
  title,
  subtitle,
  note,
  ctaLabel,
  ctaHref,
  items = [],
}: {
  title?: string
  subtitle?: string
  note?: string
  ctaLabel?: string
  ctaHref?: string
  items?: CatalogItem[]
}) {
  return (
    <section className="section catalog">
      <div className="container">
        {(title || subtitle) && (
          <header className="catalog-header">
            {title && <h2 className="section-title catalog-title">{title}</h2>}
            {subtitle && <p className="lead catalog-sub">{subtitle}</p>}
          </header>
        )}

        <div className="catalog-grid">
          {items.map((item, i) => {
            const Tag = item.href ? 'a' : 'article'
            return (
              <Tag
                key={i}
                className="card catalog-item"
                {...(item.href ? { href: item.href } : {})}
              >
                <span className="icon-badge">
                  <Icon name={item.icon} size={24} />
                </span>
                <h3 className="catalog-item-name">{item.name}</h3>
                {item.description && (
                  <p className="catalog-item-desc">{item.description}</p>
                )}
                {item.price && <p className="catalog-item-price">{item.price}</p>}
              </Tag>
            )
          })}
        </div>

        {ctaLabel && ctaHref && (
          <div className="catalog-cta">
            <a href={ctaHref} className="btn btn-outline">
              {ctaLabel}
            </a>
          </div>
        )}

        {note && <p className="catalog-note">{note}</p>}
      </div>
    </section>
  )
}
