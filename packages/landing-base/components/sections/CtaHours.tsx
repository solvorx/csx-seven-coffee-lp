/**
 * Tabla de horarios del cierre, compartida por CtaSimple y CtaSplit.
 *
 * Vive en su propio archivo para que las dos secciones rendericen exactamente
 * el mismo marcado: si una usara <dl> y la otra una <ul>, el CSS tendría que
 * duplicarse y las dos versiones se irían separando con el tiempo.
 *
 * <dl> y no <ul> porque cada fila es un par término/definición (día → horario),
 * que es lo que un lector de pantalla necesita para anunciarlas emparejadas.
 * El <div> intermedio es HTML5 válido dentro de <dl> y es lo que permite que
 * cada fila sea una caja flex con su propia línea divisoria.
 */
export default function CtaHours({
  hours,
  note,
}: {
  hours: { day: string; time: string }[]
  note?: string
}) {
  if (!hours.length) return null

  return (
    <div className="cta-hours">
      <dl className="cta-hours-list">
        {hours.map((entry) => (
          <div key={entry.day} className="cta-hours-row">
            <dt className="cta-hours-day">{entry.day}</dt>
            <dd className="cta-hours-time">{entry.time}</dd>
          </div>
        ))}
      </dl>
      {note && <p className="cta-hours-note">{note}</p>}
    </div>
  )
}
