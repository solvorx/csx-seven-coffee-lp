import Icon from '../Icon'

export default function FooterSimple({
  businessName,
  phone,
  address,
  year = new Date().getFullYear(),
}: {
  businessName: string
  phone?: string
  address?: string
  year?: number
}) {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <p className="footer-name">
          © {year} {businessName}
        </p>
        <div className="footer-contact">
          {/* El teléfono es un enlace tel:, no texto suelto: en mobile se toca y llama. */}
          {phone && (
            <a href={`tel:${phone.replace(/\s/g, '')}`} className="footer-link">
              <Icon name="phone" size={16} />
              <span>{phone}</span>
            </a>
          )}
          {address && (
            <span className="footer-link">
              <Icon name="map-pin" size={16} />
              <span>{address}</span>
            </span>
          )}
        </div>
      </div>
    </footer>
  )
}
