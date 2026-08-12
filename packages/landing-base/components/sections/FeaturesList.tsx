import type { IconName } from '../../schema/icons'
import Icon from '../Icon'

export default function FeaturesList({
  title,
  items = [],
}: {
  title?: string
  items?: { icon: IconName; title: string; description: string }[]
}) {
  return (
    <section className="section">
      <div className="container-narrow">
        {title && <h2 className="section-title">{title}</h2>}
        <div className="list">
          {items.map((item, i) => (
            <article key={i} className="row">
              <span className="icon-badge row-icon">
                <Icon name={item.icon} size={24} />
              </span>
              <div>
                <h3 className="row-title">{item.title}</h3>
                <p className="row-desc">{item.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
