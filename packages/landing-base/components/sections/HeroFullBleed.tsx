export default function HeroFullBleed({
  eyebrow,
  title,
  subtitle,
  ctaLabel = 'Empezar ahora',
  ctaHref = '#contacto',
  proofLine,
  image,
  imageAlt = '',
}: {
  eyebrow?: string
  title: string
  subtitle?: string
  ctaLabel?: string
  ctaHref?: string
  proofLine?: string
  image?: string
  imageAlt?: string
}) {
  return (
    <section className="hero-full">
      {image && (
        <img src={image} alt={imageAlt} className="hero-bg" fetchPriority="high" />
      )}
      {/*
        Overlay sólido en vez de translúcido: sobre una foto clara, el texto
        blanco con un velo suave puede bajar de 4.5:1 sin que se note al ojo.
      */}
      <div className="hero-scrim" />

      <div className="container hero-content">
        {eyebrow && <p className="eyebrow hero-eyebrow">{eyebrow}</p>}
        <h1 className="hero-title">{title}</h1>
        {subtitle && <p className="hero-sub">{subtitle}</p>}
        <a href={ctaHref} className="btn">
          {ctaLabel}
        </a>
        {proofLine && <p className="proof-line">{proofLine}</p>}
      </div>
    </section>
  )
}
