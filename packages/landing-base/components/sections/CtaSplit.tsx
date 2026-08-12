import CtaHours from './CtaHours'

export default function CtaSplit({
  title,
  subtitle,
  ctaLabel = 'Contactanos',
  ctaHref = '#contacto',
  hours,
  hoursNote,
}: {
  title: string
  subtitle?: string
  ctaLabel?: string
  ctaHref?: string
  hours?: { day: string; time: string }[]
  hoursNote?: string
}) {
  return (
    <section id="contacto" className="section">
      <div className="container">
        <div className="card cta-box glass-blur">
          <div>
            <h2 className="cta-title">{title}</h2>
            {subtitle && <p className="cta-sub">{subtitle}</p>}
            {hours && <CtaHours hours={hours} note={hoursNote} />}
          </div>
          <a href={ctaHref} className="btn cta-btn">
            {ctaLabel}
          </a>
        </div>
      </div>
    </section>
  )
}
