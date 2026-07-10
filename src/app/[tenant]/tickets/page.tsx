import { getTenantBySlug, getDefaultTenantConfig } from '@/lib/tenant'
import { notFound } from 'next/navigation'

type Props = {
  params: Promise<{ tenant: string }>
}

export default async function TicketsPage({ params }: Props) {
  const { tenant: slug } = await params
  const tenantConfig = await getTenantBySlug(slug) ?? getDefaultTenantConfig()

  if (!tenantConfig) {
    notFound()
  }

  const primaryColor = tenantConfig.primary_color || '#FF6B00'

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '40px 20px' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '10px', color: '#222' }}>
        🎟️ Tickets & Pricing
      </h1>
      <p style={{ color: '#666', marginBottom: '30px' }}>
        Choose the perfect ticket for your visit to {tenantConfig.name}.
      </p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
        gap: '20px',
      }}>
        {ticketTypes.map((ticket) => (
          <div key={ticket.slug} style={{
            background: 'white',
            borderRadius: '12px',
            padding: '25px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
            border: `2px solid ${ticket.featured ? primaryColor : '#eee'}`,
            position: 'relative',
          }}>
            {ticket.featured && (
              <div style={{
                position: 'absolute',
                top: '-10px',
                right: '15px',
                background: primaryColor,
                color: 'white',
                padding: '3px 12px',
                borderRadius: '20px',
                fontSize: '11px',
                fontWeight: 700,
              }}>
                MOST POPULAR
              </div>
            )}
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '5px', color: '#222' }}>
              {ticket.emoji} {ticket.name}
            </h3>
            <p style={{ fontSize: '13px', color: '#888', marginBottom: '10px' }}>{ticket.age}</p>
            <div style={{ fontSize: '28px', fontWeight: 800, color: primaryColor, marginBottom: '10px' }}>
              RM {ticket.price}
            </div>
            <button style={{
              width: '100%',
              padding: '10px',
              background: primaryColor,
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontWeight: 700,
              cursor: 'pointer',
              fontSize: '14px',
            }}>
              Book Now
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

const ticketTypes = [
  { slug: 'infant', name: 'Infant', emoji: '👶', age: '0-1 years', price: 'FREE', featured: false },
  { slug: 'toddler', name: 'Toddler', emoji: '🧒', age: '2-4 years', price: '25', featured: false },
  { slug: 'kid', name: 'Kid', emoji: '👦', age: '5-12 years', price: '35', featured: true },
  { slug: 'teen', name: 'Teen', emoji: '🧑', age: '13-17 years', price: '30', featured: false },
  { slug: 'adult', name: 'Adult', emoji: '👨', age: '18-59 years', price: '15', featured: false },
  { slug: 'senior', name: 'Senior', emoji: '👴', age: '60+ years', price: '10', featured: false },
]
