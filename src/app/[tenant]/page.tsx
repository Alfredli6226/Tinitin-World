import { getTenantBySlug, getDefaultTenantConfig } from '@/lib/tenant'
import { notFound } from 'next/navigation'

type Props = {
  params: Promise<{ tenant: string }>
}

export default async function TenantHomePage({ params }: Props) {
  const { tenant: slug } = await params
  const tenantConfig = await getTenantBySlug(slug) ?? getDefaultTenantConfig()

  if (!tenantConfig) {
    notFound()
  }

  const primaryColor = tenantConfig.primary_color || '#FF6B00'

  return (
    <div>
      {/* Hero Section */}
      <section style={{
        background: `linear-gradient(135deg, ${primaryColor} 0%, #cc5500 100%)`,
        color: 'white',
        padding: '80px 20px',
        textAlign: 'center',
      }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '15px' }}>
          Welcome to {tenantConfig.name}
        </h1>
        <p style={{ fontSize: '1.1rem', opacity: 0.9, maxWidth: '600px', margin: '0 auto 30px' }}>
          The ultimate indoor playground experience for kids and families.
          Safe, fun, and unforgettable adventures await!
        </p>
        <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <a
            href={`/${slug}/tickets`}
            style={{
              padding: '14px 32px',
              background: 'white',
              color: primaryColor,
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: 700,
              fontSize: '16px',
            }}
          >
            Book Tickets →
          </a>
          <a
            href={`/${slug}/party`}
            style={{
              padding: '14px 32px',
              background: 'rgba(255,255,255,0.15)',
              color: 'white',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: 600,
              fontSize: '16px',
              border: '1px solid rgba(255,255,255,0.3)',
            }}
          >
            Birthday Parties
          </a>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '60px 20px', maxWidth: '1000px', margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontSize: '1.8rem', fontWeight: 800, marginBottom: '40px', color: '#222' }}>
          Why {tenantConfig.name}?
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '30px',
        }}>
          <FeatureCard
            icon="🎠"
            title="Safe & Clean"
            desc="Fully supervised play areas with regular sanitation and safety checks."
          />
          <FeatureCard
            icon="🎨"
            title="Creative Play"
            desc="Interactive zones designed to spark imagination and encourage social play."
          />
          <FeatureCard
            icon="🎉"
            title="Party Ready"
            desc="Host unforgettable birthday parties with dedicated party hosts and catering."
          />
          <FeatureCard
            icon="👨‍👩‍👧‍👦"
            title="Family Fun"
            desc="Activities for all ages. Parents can relax while kids play safely."
          />
          <FeatureCard
            icon="🏫"
            title="School Trips"
            desc="Educational and fun field trips designed for schools and daycare centers."
          />
          <FeatureCard
            icon="🎟️"
            title="Easy Booking"
            desc="Online ticket booking with instant QR code delivery."
          />
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        background: '#222',
        color: '#999',
        padding: '30px 20px',
        textAlign: 'center',
        fontSize: '13px',
      }}>
        <p>© {new Date().getFullYear()} {tenantConfig.name}. All rights reserved.</p>
        <p style={{ marginTop: '5px' }}>Powered by TiniTin Platform</p>
      </footer>
    </div>
  )
}

function FeatureCard({ icon, title, desc }: { icon: string; title: string; desc: string }) {
  return (
    <div style={{
      background: 'white',
      borderRadius: '12px',
      padding: '30px',
      boxShadow: '0 2px 15px rgba(0,0,0,0.06)',
      textAlign: 'center',
      border: '1px solid #f0f0f0',
    }}>
      <div style={{ fontSize: '40px', marginBottom: '15px' }}>{icon}</div>
      <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px', color: '#222' }}>{title}</h3>
      <p style={{ fontSize: '14px', color: '#666', lineHeight: 1.6 }}>{desc}</p>
    </div>
  )
}
