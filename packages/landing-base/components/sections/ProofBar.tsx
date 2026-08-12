import type { CSSProperties } from 'react'

export default function ProofBar({
  items = [],
}: {
  items?: { value: string; label: string }[]
}) {
  return (
    // Va inmediatamente después del hero: es el punto donde el visitante
    // decide si seguir leyendo. Números concretos, no adjetivos.
    <section className="proof glass-blur">
      <div
        className="container proof-grid"
        // Equivalente a `v-bind('items.length')` del Vue original: una
        // custom property por instancia que la media query de ProofBar.css
        // consume (ver el comentario ahí).
        style={{ '--proof-cols': items.length } as CSSProperties}
      >
        {items.map((item, i) => (
          <div key={i} className="proof-item">
            <p className="proof-value">{item.value}</p>
            <p className="proof-label">{item.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
