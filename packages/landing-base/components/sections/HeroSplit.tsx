'use client'

import { useEffect, useRef, useState } from 'react'

export default function HeroSplit({
  eyebrow,
  title,
  titleAccent,
  subtitle,
  ctaLabel = 'Empezar ahora',
  ctaHref = '#contacto',
  proofLine,
  image,
  imageAlt = '',
}: {
  eyebrow?: string
  title: string
  titleAccent?: string
  subtitle?: string
  ctaLabel?: string
  ctaHref?: string
  proofLine?: string
  image?: string
  imageAlt?: string
}) {
  /*
   * Si la foto todavía no está en public/, el navegador dibuja el ícono de
   * imagen rota, que se ve peor que no tener nada. Preferimos el bloque vacío
   * hasta que el cliente mande el material.
   *
   * No alcanza con onError: la imagen del hero se pide mientras el navegador
   * parsea el HTML del SSR, o sea antes de que React hidrate y enganche el
   * listener. Por eso al montar hay que consultar el estado ya resuelto.
   */
  const [imageFailed, setImageFailed] = useState(false)
  const imageEl = useRef<HTMLImageElement | null>(null)

  useEffect(() => {
    const el = imageEl.current
    if (el?.complete && el.naturalWidth === 0) setImageFailed(true)
  }, [])

  return (
    <section className="section">
      <div className="container hero-grid">
        <div>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1 className="hero-title">
            {title}
            {titleAccent && <span className="hero-accent">{titleAccent}</span>}
          </h1>
          {subtitle && <p className="lead hero-sub">{subtitle}</p>}
          <a href={ctaHref} className="btn">
            {ctaLabel}
          </a>
          {proofLine && <p className="proof-line">{proofLine}</p>}
        </div>

        <div className="hero-media card glass-blur">
          {/*
            width/height reservan el espacio antes de que cargue la imagen.
            Sin eso el texto salta cuando entra (Cumulative Layout Shift).
            El alt viene del client.json: una imagen de hero sin alt deja a
            quien usa lector de pantalla sin la mitad del mensaje.
          */}
          {image && !imageFailed && (
            <img
              ref={imageEl}
              src={image}
              alt={imageAlt}
              width={800}
              height={600}
              loading="eager"
              fetchPriority="high"
              onError={() => setImageFailed(true)}
            />
          )}
        </div>
      </div>
    </section>
  )
}
