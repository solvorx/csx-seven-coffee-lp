/**
 * Reemplaza a `useSchemaOrg` (nuxt-schema-org). Ese módulo no tiene
 * equivalente en Next y lo que emite acá son dos objetos literales de
 * schema.org — no justifica sumar una dependencia sólo para esto.
 *
 * `defineLocalBusiness` vivía en index.vue; `defineQuestion` vivía adentro de
 * FaqAccordion.vue. Acá los arma Landing.tsx, que es quien tiene a mano tanto
 * `client.business` como los props de la sección `faq.accordion` (si existe).
 */
function serialize(data: unknown) {
  // Evita que un '</script>' dentro de un string (un copy raro del cliente)
  // cierre el tag antes de tiempo y rompa el resto del HTML.
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

export function LocalBusinessJsonLd({
  name,
  address,
  telephone,
}: {
  name: string
  address?: string
  telephone?: string
}) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name,
    ...(address ? { address } : {}),
    ...(telephone ? { telephone } : {}),
  }
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serialize(data) }}
    />
  )
}

/**
 * Marca las preguntas como FAQPage en schema.org. Google puede mostrarlas
 * desplegadas bajo el resultado de búsqueda, lo que ocupa más alto de página
 * y es de las pocas cosas que todavía mueven el CTR orgánico.
 */
export function FaqJsonLd({ items }: { items: { question: string; answer: string }[] }) {
  if (!items.length) return null
  const data = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  }
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serialize(data) }}
    />
  )
}
