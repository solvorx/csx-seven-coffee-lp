'use client'

import { useEffect, useId, useState } from 'react'
import type { PageConfig } from '../schema/theme'
import Icon from './Icon'

/** El nombre de la red se muestra escrito: un icono solo obliga a adivinar. */
const SOCIAL_LABEL = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  whatsapp: 'WhatsApp',
} as const

/**
 * Header simple y estático (no sticky, a propósito: evita pelear con el
 * z-index del backdrop de glass y no le suma complejidad a un sistema que
 * hoy no la necesita).
 *
 * La nav se arma de una sola de dos formas, nunca de las dos a la vez: con
 * páginas extra (`client.pages`) navega por página; sin ellas, por sección
 * dentro del home. Quién decide eso es Landing.tsx, que es el que sabe qué
 * lista de secciones se está renderizando.
 *
 * 'use client' porque en mobile la nav vive detrás de un botón: cuatro o
 * cinco links en una sola fila no entran en 375px, y envolverlos a una
 * segunda línea (lo que hacía antes) empujaba el hero 100px+ hacia abajo
 * antes de que apareciera una sola letra de contenido. Arriba de 48rem el
 * botón se oculta por CSS y la nav vuelve a su fila de siempre — el estado
 * de React no cambia nada ahí, sólo importa por debajo del corte.
 */
export default function SiteHeader({
  name,
  logo,
  logoIsWordmark,
  pages,
  currentSlug,
  sectionNav,
  social,
}: {
  name: string
  logo?: string
  logoIsWordmark?: boolean
  pages?: PageConfig[]
  currentSlug?: string
  sectionNav?: { id: string; label: string }[]
  social?: { network: keyof typeof SOCIAL_LABEL; href: string }
}) {
  const hasNav = !!pages?.length
  const hasSectionNav = !hasNav && !!sectionNav?.length
  const hasAnyNav = hasNav || hasSectionNav || !!social
  // Un logotipo ya dice el nombre; repetirlo al lado en texto lo duplica.
  const soloMarca = !!logo && !!logoIsWordmark

  const [open, setOpen] = useState(false)
  const navId = useId()
  const close = () => setOpen(false)

  // Escape cierra desde cualquier punto del panel, no sólo con el foco en el
  // botón — es el único cierre por teclado que no depende de saber dónde
  // quedó el foco adentro de la lista de links.
  useEffect(() => {
    if (!open) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <header className="site-header">
      <div className="container site-header-inner">
        <a href="/" className="site-header-brand">
          {logo && (
            <img
              src={logo}
              // Cuando el logo ES el nombre, el alt es el nombre a secas: no
              // hay texto al lado que lo diga, así que este es el único lugar
              // donde un lector de pantalla se entera de la marca.
              alt={soloMarca ? name : `Logo de ${name}`}
              width={64}
              height={64}
              className="site-header-logo"
            />
          )}
          {!soloMarca && <span className="site-header-name">{name}</span>}
        </a>

        {hasAnyNav && (
          <button
            type="button"
            className="site-nav-toggle"
            aria-expanded={open}
            aria-controls={navId}
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? 'x' : 'menu'} size={24} />
          </button>
        )}

        {hasAnyNav && (
          <nav
            id={navId}
            className="site-nav"
            data-open={open}
            aria-label="Principal"
          >
            {hasNav &&
              [
                <a
                  key="home"
                  href="/"
                  className="site-nav-link"
                  onClick={close}
                  // Sin slug activo estamos en el home. aria-current le dice al
                  // lector de pantalla dónde está parado; el resaltado visual
                  // sale del mismo atributo, así no pueden desincronizarse.
                  {...(currentSlug ? {} : { 'aria-current': 'page' as const })}
                >
                  Inicio
                </a>,
                ...pages.map((page) => (
                  <a
                    key={page.slug}
                    href={`/${page.slug}/`}
                    className="site-nav-link"
                    onClick={close}
                    {...(currentSlug === page.slug
                      ? { 'aria-current': 'page' as const }
                      : {})}
                  >
                    {page.navLabel}
                  </a>
                )),
              ]}

            {hasSectionNav &&
              sectionNav.map((entry) => (
                <a
                  key={entry.id}
                  href={`#${entry.id}`}
                  className="site-nav-link"
                  onClick={close}
                >
                  {entry.label}
                </a>
              ))}

            {social && (
              <a
                href={social.href}
                className="site-nav-link site-nav-social"
                // Sale del sitio: se abre aparte para no perder la landing.
                target="_blank"
                rel="noopener noreferrer"
                onClick={close}
              >
                <Icon name={social.network} size={18} />
                {SOCIAL_LABEL[social.network]}
              </a>
            )}
          </nav>
        )}
      </div>
    </header>
  )
}
