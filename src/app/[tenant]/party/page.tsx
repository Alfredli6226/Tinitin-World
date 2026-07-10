import { getTenantBySlug, getDefaultTenantConfig } from '@/lib/tenant'
import { notFound } from 'next/navigation'

type Props = {
  params: Promise<{ tenant: string }>
}

export default async function PartyPage({ params }: Props) {
  const { tenant: slug } = await params
  const tenantConfig = await getTenantBySlug(slug) ?? getDefaultTenantConfig()

  if (!tenantConfig) {
    notFound()
  }

  const primaryColor = tenantConfig.primary_color || '#FF6B00'

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '40px 20px' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '10px', color: '#222' }}>
        🎉 Birthday Parties
      </h1>
      <p style={{ color: '#666', marginBottom: '30px' }}>
        Celebrate your child&apos;s birthday at {tenantConfig.name}! We make it easy and unforgettable.
      </p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '20px',
      }}>
        <PartyPackageCard
          title="Basic Party"
          price="499"
          features={['2 hours play time', 'Party host', '10 kids included', 'Basic decorations', 'Invitation cards']}
          color={primaryColor}
        />
        <PartyPackageCard
          title="Premium Party"
          price="799"
          featured
          features={['3 hours play time', 'Dedicated party host', '15 kids included', 'Themed decorations', 'Food & drinks', 'Goodie bags', 'Photo booth']}
          color={primaryColor}
        />
        <PartyPackageCard
          title="Deluxe Party"
          price="1299"
          features={['4 hours play time', 'VIP party host', '20 kids included', 'Full themed decorations', 'Catering service', 'Custom cake', 'Goodie bags', 'Photo & video']}
          color={primaryColor}
        />
      </div>
    </div>
  )
}

function PartyPackageCard({ title, price, features, color, featured }: {
  title: string
  price: string
  features: string[]
  color: string
  featured?: boolean
}) {
  return (
    <div style={{
      background: 'white',
      borderRadius: '12px',
      padding: '30px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
      border: `2px solid ${featured ? color : '#eee'}`,
    }}>
      {featured && (
        <div style={{
          background: color,
          color: 'white',
          padding: '4px 12px',
          borderRadius: '20px',
          fontSize: '11px',
          fontWeight: 700,
          display: 'inline-block',
          marginBottom: '10px',
        }}>
          RECOMMENDED
        </div>
      )}
      <h3 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '5px', color: '#222' }}>{title}</h3>
      <div style={{ fontSize: '30px', fontWeight: 800, color, marginBottom: '20px' }}>
        RM {price}
      </div>
      <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 20px' }}>
        {features.map((f, i) => (
          <li key={i} style={{
            padding: '6px 0',
            fontSize: '14px',
            color: '#555',
            borderBottom: '1px solid #f5f5f5',
          }}>
            ✓ {f}
          </li>
        ))}
      </ul>
      <button style={{
        width: '100%',
        padding: '12px',
        background: color,
        color: 'white',
        border: 'none',
        borderRadius: '6px',
        fontWeight: 700,
        cursor: 'pointer',
        fontSize: '15px',
      }}>
        Book This Package
      </button>
    </div>
  )
}
