import CtaHours from './CtaHours'

export default function CtaSimple({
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
    <section id="contacto" className="section cta">
      <div className="container-narrow">
        <h2 className="cta-title">{title}</h2>
        {subtitle && <p className="cta-sub">{subtitle}</p>}
        {hours && <CtaHours hours={hours} note={hoursNote} />}
        <a href={ctaHref} className="btn cta-btn">
          {ctaLabel}
        </a>
      </div>
    </section>
  )
}
