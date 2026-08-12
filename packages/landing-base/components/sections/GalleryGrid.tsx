'use client'

import { useEffect, useRef, useState } from 'react'
import Icon from '../Icon'

/**
 * Tira de fotos. Cada foto que falla se oculta sola, sin ícono roto: útil
 * porque en la práctica las imágenes se agregan de a poco, no todas juntas
 * el día que se arma la landing. Mismo patrón defensivo que HeroSplit.tsx
 * (ver el comentario ahí sobre la ventana de hidratación).
 *
 * Cada foto abre en un lightbox propio: la grilla recorta a 3:4 (necesario
 * para que cualquier cantidad de fotos acomode sin huecos, ver .gallery-grid
 * en el CSS), y esa misma regla le saca detalle a una imagen densa — una
 * página de catálogo con precios, por ejemplo. El lightbox es donde se ve
 * la foto entera, sin el recorte de la grilla.
 */
export default function GalleryGrid({
  title,
  images = [],
}: {
  title?: string
  images?: { src: string; alt: string }[]
}) {
  const [failed, setFailed] = useState<Record<number, boolean>>({})
  const imageEls = useRef<(HTMLImageElement | null)[]>([])

  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const closeRef = useRef<HTMLButtonElement | null>(null)
  const overlayRef = useRef<HTMLDivElement | null>(null)
  const wasOpenRef = useRef(false)

  useEffect(() => {
    imageEls.current.forEach((el, i) => {
      if (el?.complete && el.naturalWidth === 0) {
        setFailed((prev) => ({ ...prev, [i]: true }))
      }
    })
  }, [])

  const close = () => {
    setOpenIndex(null)
    // Devuelve el foco a la miniatura que abrió el lightbox: sin esto, al
    // cerrar con Escape o el botón de cerrar, el foco queda flotando en un
    // elemento que ya no está (el propio botón de cerrar se desmontó).
    triggerRef.current?.focus()
  }

  const step = (dir: 1 | -1) => {
    setOpenIndex((i) => (i === null ? i : (i + dir + images.length) % images.length))
  }

  // El foco arranca en "cerrar" sólo al ABRIR, no en cada paso de
  // anterior/siguiente — si lo hiciera en cada paso, le robaría el foco al
  // botón que la persona acaba de clickear.
  useEffect(() => {
    if (openIndex !== null && !wasOpenRef.current) closeRef.current?.focus()
    wasOpenRef.current = openIndex !== null
  }, [openIndex])

  // Con el lightbox abierto, el fondo no scrollea: sin esto, en mobile un
  // swipe vertical mueve la página entera por debajo de la foto.
  useEffect(() => {
    if (openIndex === null) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [openIndex])

  useEffect(() => {
    if (openIndex === null) return

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        close()
        return
      }
      if (images.length > 1 && e.key === 'ArrowRight') {
        step(1)
        return
      }
      if (images.length > 1 && e.key === 'ArrowLeft') {
        step(-1)
        return
      }
      // Trampa de foco a mano: con 1 a 3 botones nomás (cerrar +
      // anterior/siguiente si hay más de una foto) no vale la pena traer
      // una librería sólo para ciclar Tab adentro del diálogo.
      if (e.key === 'Tab') {
        const focusables = overlayRef.current?.querySelectorAll('button')
        if (!focusables || focusables.length === 0) return
        const list = Array.from(focusables) as HTMLElement[]
        const first = list[0]
        const last = list[list.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openIndex])

  if (!images.length) return null

  const openImage = openIndex !== null ? images[openIndex] : null

  return (
    <section className="section gallery">
      <div className="container">
        {title && <h2 className="section-title gallery-title">{title}</h2>}
        <div className="gallery-grid">
          {images.map((image, i) => (
            <div
              key={i}
              className="gallery-item"
              style={failed[i] ? { display: 'none' } : undefined}
            >
              <button
                type="button"
                className="gallery-trigger"
                // El nombre accesible del botón es el alt de la foto: "Ampliar"
                // a secas no dice qué se está por ampliar.
                aria-label={`Ampliar: ${image.alt}`}
                onClick={(e) => {
                  triggerRef.current = e.currentTarget
                  setOpenIndex(i)
                }}
              >
                <img
                  ref={(el) => {
                    imageEls.current[i] = el
                  }}
                  src={image.src}
                  alt={image.alt}
                  loading="lazy"
                  onError={() => setFailed((prev) => ({ ...prev, [i]: true }))}
                />
              </button>
            </div>
          ))}
        </div>
      </div>

      {openImage && (
        <div
          ref={overlayRef}
          className="gallery-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={openImage.alt}
          onClick={close}
        >
          <button
            type="button"
            ref={closeRef}
            className="gallery-lightbox-close"
            aria-label="Cerrar"
            onClick={(e) => {
              e.stopPropagation()
              close()
            }}
          >
            <Icon name="x" size={24} />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              className="gallery-lightbox-nav gallery-lightbox-prev"
              aria-label="Foto anterior"
              onClick={(e) => {
                e.stopPropagation()
                step(-1)
              }}
            >
              <Icon name="chevron-left" size={28} />
            </button>
          )}

          <img
            className="gallery-lightbox-img"
            src={openImage.src}
            alt={openImage.alt}
            // Frena la propagación: sin esto, tocar la foto burbujea hasta
            // el overlay y cierra el lightbox que se acaba de abrir.
            onClick={(e) => e.stopPropagation()}
          />

          {images.length > 1 && (
            <button
              type="button"
              className="gallery-lightbox-nav gallery-lightbox-next"
              aria-label="Foto siguiente"
              onClick={(e) => {
                e.stopPropagation()
                step(1)
              }}
            >
              <Icon name="chevron-right" size={28} />
            </button>
          )}
        </div>
      )}
    </section>
  )
}
