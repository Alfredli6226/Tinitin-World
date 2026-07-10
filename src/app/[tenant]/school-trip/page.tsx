import { getTenantBySlug, getDefaultTenantConfig } from '@/lib/tenant'
import { notFound } from 'next/navigation'

type Props = {
  params: Promise<{ tenant: string }>
}

export default async function SchoolTripPage({ params }: Props) {
  const { tenant: slug } = await params
  const tenantConfig = await getTenantBySlug(slug) ?? getDefaultTenantConfig()

  if (!tenantConfig) {
    notFound()
  }

  const primaryColor = tenantConfig.primary_color || '#FF6B00'

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '40px 20px' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '10px', color: '#222' }}>
        🏫 School Trips
      </h1>
      <p style={{ color: '#666', marginBottom: '30px' }}>
        Educational and fun field trips at {tenantConfig.name} for schools and daycare centers.
      </p>

      <section style={{
        background: 'white',
        borderRadius: '12px',
        padding: '30px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
        marginBottom: '30px',
      }}>
        <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '15px', color: '#222' }}>
          What We Offer
        </h2>
        <div style={{ display: 'grid', gap: '15px' }}>
          {[
            { title: 'Guided Play Sessions', desc: 'Structured play activities supervised by our trained staff' },
            { title: 'Educational Workshops', desc: 'Interactive learning through play and group activities' },
            { title: 'Group Discounts', desc: 'Special rates for school groups of 10+ children' },
            { title: 'Flexible Scheduling', desc: 'Morning or afternoon sessions to fit your timetable' },
            { title: 'Safety First', desc: 'Fully supervised environment with safety protocols' },
          ].map((item, i) => (
            <div key={i} style={{
              display: 'flex',
              gap: '15px',
              padding: '12px 0',
              borderBottom: '1px solid #f0f0f0',
            }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: `${primaryColor}15`,
                color: primaryColor,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '14px',
                minWidth: '32px',
              }}>
                {i + 1}
              </div>
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 600, color: '#333', marginBottom: '3px' }}>{item.title}</h3>
                <p style={{ fontSize: '13px', color: '#888', margin: 0 }}>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div style={{ textAlign: 'center' }}>
        <a
          href={`mailto:info@${slug}.com`}
          style={{
            padding: '14px 40px',
            background: primaryColor,
            color: 'white',
            borderRadius: '8px',
            textDecoration: 'none',
            fontWeight: 700,
            fontSize: '16px',
            display: 'inline-block',
          }}
        >
          Enquire About School Trips
        </a>
      </div>
    </div>
  )
}
