/**
 * Mapa embebido de Google, para un local con **una sola** dirección.
 *
 * Es la sección más cara de la página: el iframe trae del orden de un mega de
 * Google y sus cookies, en un sistema que se self-hostea las fuentes para
 * garantizar CLS 0. Dos mitigaciones, las dos necesarias:
 *
 * - `loading="lazy"`: el mapa vive al final de la página, así que quien no
 *   llega hasta ahí no le pide nada a Google.
 * - El marco tiene `aspect-ratio` fijo (ver el CSS): el iframe reserva su
 *   caja antes de cargar y no empuja nada cuando aparece.
 *
 * Para varias sucursales esto no sirve: un embed muestra un punto. Ahí van
 * tarjetas por sucursal con su propio "Cómo llegar".
 */
export default function MapEmbed({
  title,
  embedUrl,
  label,
  address,
  ctaLabel,
  ctaHref,
}: {
  title?: string
  embedUrl: string
  label: string
  address?: string
  ctaLabel?: string
  ctaHref?: string
}) {
  return (
    <section className="section map">
      <div className="container">
        {title && <h2 className="section-title map-title">{title}</h2>}

        {/* .card para que el marco tome la piel del estilo activo (borde,
            radio y sombra de glass/clay/minimal) en vez de definir la suya. */}
        <div className="card map-frame">
          <iframe
            src={embedUrl}
            title={label}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>

        {(address || (ctaLabel && ctaHref)) && (
          <div className="map-foot">
            {address && <p className="map-address">{address}</p>}
            {ctaLabel && ctaHref && (
              <a href={ctaHref} className="btn btn-outline">
                {ctaLabel}
              </a>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
