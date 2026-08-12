import type { CSSProperties } from 'react'
import Icon from '../Icon'

export default function PricingCards({
  title,
  plans = [],
}: {
  title?: string
  plans?: {
    name: string
    price: string
    period: string
    description: string
    features: string[]
    ctaLabel: string
    ctaHref: string
    highlighted: boolean
  }[]
}) {
  return (
    <section id="precios" className="section pricing">
      <div className="container">
        {title && <h2 className="section-title pricing-title">{title}</h2>}
        <div
          className="pricing-grid"
          // Equivalente a `v-bind('plans.length')` del Vue original — ver el
          // comentario en PricingCards.css.
          style={{ '--pricing-cols': plans.length } as CSSProperties}
        >
          {plans.map((plan, i) => (
            <article
              key={i}
              className={`card plan${plan.highlighted ? ' plan-featured glass-blur' : ''}`}
            >
              {plan.highlighted && <p className="badge">Más elegido</p>}
              <h3 className="plan-name">{plan.name}</h3>
              <p className="plan-price">
                <span className="plan-amount">{plan.price}</span>
                <span className="plan-period">{plan.period}</span>
              </p>
              <p className="plan-desc">{plan.description}</p>
              <ul className="plan-features">
                {plan.features.map((feature, j) => (
                  <li key={j}>
                    <Icon name="check" size={18} className="plan-check" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <a
                href={plan.ctaHref}
                className={`btn plan-cta${plan.highlighted ? '' : ' btn-outline'}`}
              >
                {plan.ctaLabel}
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
