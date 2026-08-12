export default function StepsTimeline({
  title,
  items = [],
}: {
  title?: string
  items?: { title: string; description: string }[]
}) {
  return (
    // Los números acá no son decoración: el contenido es una secuencia real
    // (semana 1 antes que semana 2). Una grilla de features NO debería
    // numerarse, porque el orden no significa nada.
    // Por eso es <ol> y no <div>: el orden está en el marcado, no sólo pintado.
    <section className="section steps">
      <div className="container-narrow">
        {title && <h2 className="section-title">{title}</h2>}
        <ol className="steps-list">
          {items.map((item, i) => (
            <li key={i} className="step">
              <span className="step-num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="step-body">
                <h3 className="step-title">{item.title}</h3>
                <p className="step-desc">{item.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
