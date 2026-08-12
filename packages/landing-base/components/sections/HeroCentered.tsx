export default function HeroCentered({
  eyebrow,
  title,
  titleAccent,
  subtitle,
  ctaLabel = 'Empezar ahora',
  ctaHref = '#contacto',
  proofLine,
}: {
  eyebrow?: string
  title: string
  titleAccent?: string
  subtitle?: string
  ctaLabel?: string
  ctaHref?: string
  proofLine?: string
}) {
  return (
    <section className="section hero">
      <div className="container-narrow">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="hero-title">
          {title}
          {titleAccent && <span className="hero-accent">{titleAccent}</span>}
        </h1>
        {subtitle && <p className="lead hero-sub">{subtitle}</p>}
        <a href={ctaHref} className="btn">
          {ctaLabel}
        </a>
        {/* Micro-prueba social pegada al CTA: donde más pesa la duda. */}
        {proofLine && <p className="proof-line">{proofLine}</p>}
      </div>
    </section>
  )
}
