import { ICONS, type IconName } from '../schema/icons'

export default function Icon({
  name,
  size = 24,
  filled = false,
  className,
}: {
  name: IconName
  size?: number
  filled?: boolean
  className?: string
}) {
  return (
    // aria-hidden porque el icono siempre acompaña a un texto que dice lo
    // mismo. Un icono decorativo anunciado por un lector de pantalla es ruido.
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      // ICONS es una constante nuestra, no entra nada del usuario: por eso
      // es seguro renderizarlo con dangerouslySetInnerHTML (ver icons.ts).
      dangerouslySetInnerHTML={{ __html: ICONS[name] }}
    />
  )
}
