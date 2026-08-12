'use client'

import { useEffect } from 'react'

/**
 * Revela el contenido con blur + opacidad + transform a medida que entra en
 * viewport. Un solo componente en el layer en vez de tocar cada componente de
 * sección: la lista de selectores define qué es un "bloque" (una tarjeta
 * entera, no cada texto suelto adentro).
 *
 * Si un ancestro ya matchea el selector, el elemento se salta — evita
 * revelar dos veces lo mismo (ej: el título dentro de una tarjeta de precio
 * no se anima aparte, ya se anima con la tarjeta entera).
 *
 * Sin JS, o con prefers-reduced-motion, la clase .reveal nunca se agrega:
 * el contenido nace visible. Nada de esto vive detrás de un flag que pueda
 * dejar contenido invisible si algo falla.
 *
 * No renderiza nada: se monta una vez en el layout, igual que el plugin
 * .client.ts de Nuxt.
 */
export default function ScrollReveal() {
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const SELECTOR = [
      '.eyebrow',
      '.hero-title',
      '.hero-sub',
      '.lead',
      '.proof-line',
      '.hero-media',
      '.proof-item',
      '.card',
      '.row',
      '.step',
      '.faq-item',
      '.gallery-item',
      '.cta-title',
      '.cta-sub',
      '.cta-btn',
      '.btn',
      '.footer-name',
      '.footer-link',
      '.section-title',
    ].join(', ')

    const seen = new WeakSet<Element>()

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
    )

    function scan() {
      // Agrupadas por padre real: los hijos de una misma grilla (tarjetas de
      // precio, ítems de galería) escalonan su aparición; un título suelto
      // sin hermanos revelables aparece sin demora.
      const groups = new Map<Element | null, Element[]>()

      document.querySelectorAll(SELECTOR).forEach((el) => {
        if (seen.has(el)) return
        if (el.parentElement?.closest(SELECTOR)) return
        seen.add(el)
        el.classList.add('reveal')
        const group = groups.get(el.parentElement) ?? []
        group.push(el)
        groups.set(el.parentElement, group)
      })

      groups.forEach((els) => {
        els.forEach((el, i) => {
          ;(el as HTMLElement).style.transitionDelay = `${Math.min(i * 70, 280)}ms`
          observer.observe(el)
        })
      })
    }

    /*
     * Red de seguridad: el rootMargin negativo de abajo (pensado para que el
     * contenido no aparezca pegado al borde del viewport) puede dejar el
     * último tramo de la página — el pie, por ejemplo — sin cruzar nunca el
     * umbral si ahí termina el scroll y no hay forma de "pasarse" un poco más
     * para que el observer dispare. Al tocar fondo, lo que quede pendiente se
     * revela igual.
     */
    function revealAtBottom() {
      const doc = document.documentElement
      if (window.innerHeight + window.scrollY < doc.scrollHeight - 2) return
      document.querySelectorAll('.reveal:not(.is-visible)').forEach((el) => {
        el.classList.add('is-visible')
        observer.unobserve(el)
      })
    }
    window.addEventListener('scroll', revealAtBottom, { passive: true })

    requestAnimationFrame(scan)

    return () => {
      window.removeEventListener('scroll', revealAtBottom)
      observer.disconnect()
    }
  }, [])

  return null
}
