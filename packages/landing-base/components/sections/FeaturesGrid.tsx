import type { IconName } from '../../schema/icons'
import Icon from '../Icon'

export default function FeaturesGrid({
  title,
  items = [],
}: {
  title?: string
  items?: { icon: IconName; title: string; description: string }[]
}) {
  return (
    <section className="section features">
      <div className="container">
        {title && <h2 className="section-title features-title">{title}</h2>}
        <div className="features-grid">
          {items.map((item, i) => (
            <article key={i} className="card feature">
              <span className="icon-badge">
                <Icon name={item.icon} size={24} />
              </span>
              <h3 className="feature-title">{item.title}</h3>
              <p className="feature-desc">{item.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
