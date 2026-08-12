/**
 * Registro de estilos base.
 *
 * Un estilo es la capa de EFECTO: geometría, superficies, profundidad y fondo.
 * No toca la estructura ni el contenido — las secciones son las mismas para
 * todos los estilos y sólo cambian de piel vía las clases compartidas
 * (.card, .btn, .icon-badge, ...) que cada hoja de estilo re-skinea.
 *
 * Para sumar un estilo nuevo:
 *   1. agregar la entrada acá
 *   2. crear app/assets/css/styles/<id>.css con todo bajo [data-style="<id>"]
 * No hay que tocar ningún componente.
 */

export type StyleDefinition = {
  /**
   * Nombre humano del estilo. Lo mostraban el CLI y el estudio, que ya no
   * existen; hoy no lo lee ningún componente. Se mantiene porque es la
   * definición de qué es cada estilo y la skill `crear-landing` lo cita por
   * ese nombre. Si algún día vuelve a haber UI de selección, ya está.
   */
  label: string
  /** Radio de esquinas. Lo define el estilo, no la IA: un radius 0 rompe el glass. */
  radius: string
  /** Ancho de borde base. */
  borderWidth: string
  /** Receta de sombra. Puede usar var(--c-primary). */
  shadow: string
  /**
   * Superficies translúcidas. Cuando es null, las superficies son sólidas y
   * la auditoría de contraste puede comparar hex contra hex directamente.
   * Cuando tiene valor, el fondo real bajo el texto es una composición y hay
   * que auditar distinto (ver auditContrast en theme.ts).
   */
  glass: {
    /** Desenfoque del backdrop-filter. */
    blur: string
    /** Opacidad de la superficie de vidrio sobre el fondo. */
    surfaceAlpha: number
    /** Opacidad del borde luminoso. */
    borderAlpha: number
  } | null
  /** Si el estilo pinta un fondo decorativo (StyleBackdrop.vue). */
  backdrop: boolean
  /** Si el contenido va dentro de una tarjeta redondeada flotando sobre el fondo. */
  shell: boolean
}

export const STYLE_REGISTRY = {
  glass: {
    label: 'Glassmorphism',
    radius: '24px',
    borderWidth: '1px',
    // Sombra difusa y baja: el vidrio flota, no se apoya con fuerza.
    shadow: '0 8px 32px rgb(0 0 0 / 0.18)',
    glass: {
      blur: '18px',
      surfaceAlpha: 0.14,
      borderAlpha: 0.28,
    },
    backdrop: true,
    // Sin shell: el gradiente cubre toda la ventana, a sangre completa.
    // No queda ningún margen que revele el color de página alrededor.
    shell: false,
  },
  clay: {
    label: 'Claymorphism',
    // 28px balancea bien los tres tamaños que reutilizan --radius: en un
    // icon-badge de 48px casi lo redondea a blob; en un botón de ~52px de
    // alto lo acerca a píldora; en una card grande se lee como esquinas
    // bien generosas sin perder la forma.
    radius: '28px',
    // Sin trazo: la profundidad la da la sombra doble, no un borde.
    borderWidth: '0px',
    // Sombra dual derivada de --c-surface (no de un gris fijo): oscura abajo
    // a la derecha para elevar, clara arriba a la izquierda simulando la luz.
    // Así funciona igual sobre una paleta pastel celeste que sobre una verde.
    shadow:
      '10px 10px 24px color-mix(in srgb, var(--c-surface) 80%, black 16%), ' +
      '-8px -8px 20px color-mix(in srgb, var(--c-surface) 58%, white 50%)',
    // Superficies sólidas: nada de vidrio ni gradiente detrás.
    glass: null,
    backdrop: false,
    shell: false,
  },
  minimal: {
    label: 'Minimalismo',
    // Esquinas presentes pero discretas: ni el 0px afilado de un futuro
    // brutalismo, ni el redondeo grande de clay. Geometría que no llama
    // la atención sobre sí misma.
    radius: '6px',
    borderWidth: '1px',
    // Nada de sombra: la separación entre elementos la da el borde fino
    // (--border-w) y el whitespace del layout, no un efecto de elevación.
    // "Menos adornos" es literal acá.
    shadow: 'none',
    glass: null,
    backdrop: false,
    shell: false,
  },
} as const satisfies Record<string, StyleDefinition>

export const STYLES = Object.keys(STYLE_REGISTRY) as [
  keyof typeof STYLE_REGISTRY,
  ...(keyof typeof STYLE_REGISTRY)[],
]

export type StyleId = keyof typeof STYLE_REGISTRY
