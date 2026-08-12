import Icon from '../Icon'

export default function FaqAccordion({
  title,
  items = [],
}: {
  title?: string
  items?: { question: string; answer: string }[]
}) {
  return (
    <section className="section">
      <div className="container-narrow">
        {title && <h2 className="section-title">{title}</h2>}
        {/*
          <details>/<summary> nativos: accesibles por teclado, funcionan sin
          JS y el contenido está en el DOM aunque esté colapsado (o sea,
          indexable). Un acordeón hecho a mano con divs suele fallar en las
          tres cosas.
        */}
        {items.map((item, i) => (
          <details key={i} className="faq-item">
            <summary className="faq-q">
              <span>{item.question}</span>
              <Icon name="check" size={20} className="faq-chevron" />
            </summary>
            <p className="faq-a">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
