/**
 * Fondo decorativo del estilo. Sin este gradiente vivo detrás, el
 * backdrop-filter no tiene nada que desenfocar y las tarjetas se ven
 * simplemente grises: el vidrio esmerilado necesita color debajo para existir.
 *
 * Todo es CSS puro — cero imágenes, cero assets por cliente.
 */
export default function StyleBackdrop() {
  return (
    // aria-hidden + pointer-events:none: es puramente decorativo, no debe
    // aparecer en el árbol de accesibilidad ni interceptar clicks.
    <div className="backdrop" aria-hidden="true">
      <div className="mesh" />
      <span className="blob blob-1" />
      <span className="blob blob-2" />
      <span className="blob blob-3" />
      <span className="blob blob-4" />
      <span className="blob blob-5" />
    </div>
  )
}
