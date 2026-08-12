import Icon from '../Icon'

export default function TestimonialsGrid({
  title,
  items = [],
}: {
  title?: string
  items?: { quote: string; name: string; role: string; rating: number }[]
}) {
  return (
    <section className="section">
      <div className="container">
        {title && <h2 className="section-title testimonials-title">{title}</h2>}
        <div className="testimonials-grid">
          {items.map((item, i) => (
            <figure key={i} className="card testimonial">
              {/*
                El rating se comunica con estrellas Y con texto para el lector
                de pantalla. Confiar sólo en el color/forma de las estrellas
                deja afuera a quien no las ve.
              */}
              <div className="stars" role="img" aria-label={`${item.rating} de 5 estrellas`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Icon
                    key={n}
                    name="star"
                    size={18}
                    filled={n <= item.rating}
                    className={n <= item.rating ? 'star-on' : 'star-off'}
                  />
                ))}
              </div>
              <blockquote className="quote">{item.quote}</blockquote>
              <figcaption className="who">
                <span className="who-name">{item.name}</span>
                <span className="who-role">{item.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
