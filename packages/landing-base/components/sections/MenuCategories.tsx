'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Carta por categorías. Cada categoría es una tarjeta con cabecera propia
 * (ilustración opcional + nombre + regla de acento) y la lista de ítems con
 * la línea punteada clásica entre nombre y precio.
 *
 * La regla de acento (`.menu-rule`) sale del color de marca por defecto, pero
 * es un gancho pensado para que un cliente la reemplace por algo suyo — ver
 * el CSS de Kafea, que la convierte en la barra rayada de su carta impresa.
 */
export default function MenuCategories({
  title,
  subtitle,
  note,
  categories = [],
}: {
  title?: string
  subtitle?: string
  /** Aclaración al pie: "los precios pueden variar", "carta completa en el local", etc. */
  note?: string
  categories?: {
    name: string
    /** Ruta a una ilustración de la categoría. Si falla, la tarjeta sigue entera. */
    icon?: string
    items: { name: string; description?: string; price: string }[]
  }[]
}) {
  /*
   * Mismo patrón defensivo que HeroSplit y GalleryGrid: un icono que no está
   * todavía no puede dejar el ícono roto del navegador en medio de la carta.
   * Se indexa por posición de categoría (no por posición de <img>) para que
   * las categorías sin icono no corran los índices.
   */
  const iconEls = useRef<(HTMLImageElement | null)[]>([])
  const [iconFailed, setIconFailed] = useState<Record<number, boolean>>({})

  useEffect(() => {
    iconEls.current.forEach((el, i) => {
      if (el?.complete && el.naturalWidth === 0) {
        setIconFailed((prev) => ({ ...prev, [i]: true }))
      }
    })
  }, [])

  return (
    <section id="carta" className="section menu">
      <div className="container">
        <header className="menu-header">
          {title && <h2 className="section-title">{title}</h2>}
          <span className="menu-rule menu-rule-lg" aria-hidden="true" />
          {subtitle && <p className="lead">{subtitle}</p>}
        </header>

        <div className="menu-grid">
          {categories.map((category, i) => (
            <article key={i} className="card menu-category">
              <header className="menu-category-head">
                {category.icon && (
                  <img
                    ref={(el) => {
                      iconEls.current[i] = el
                    }}
                    src={category.icon}
                    alt=""
                    className="menu-category-icon"
                    loading="lazy"
                    style={iconFailed[i] ? { display: 'none' } : undefined}
                    onError={() => setIconFailed((prev) => ({ ...prev, [i]: true }))}
                  />
                )}
                <h3 className="menu-category-name">{category.name}</h3>
                <span className="menu-rule" aria-hidden="true" />
              </header>

              <ul className="menu-items">
                {category.items.map((item, j) => (
                  <li key={j} className="menu-item">
                    {/*
                      La línea punteada entre el nombre y el precio es
                      tipografía de carta de toda la vida: deja leer la fila
                      de corrido sin que el ojo tenga que saltar el espacio
                      en blanco.
                    */}
                    <div className="menu-item-row">
                      <span className="menu-item-name">{item.name}</span>
                      <span className="menu-item-leader" aria-hidden="true" />
                      <span className="menu-item-price">{item.price}</span>
                    </div>
                    {item.description && (
                      <p className="menu-item-desc">{item.description}</p>
                    )}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        {note && <p className="menu-note">{note}</p>}
      </div>
    </section>
  )
}
