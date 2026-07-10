'use client'

import { useState, useEffect } from 'react'
import type { TenantConfig } from '@/lib/tenant'
import { useCustomerAuth } from '@/lib/customer-auth-context'
import { useTenant } from '@/lib/tenant-context'

type ContentBlock = {
  id: string
  block_key: string
  title: string
  content: string
  image_url: string | null
}

type Props = {
  tenantConfig: TenantConfig
  slug: string
}

export default function TenantHomeClient({ tenantConfig, slug }: Props) {
  const primaryColor = tenantConfig.primary_color || '#FF6B00'
  const { user } = useCustomerAuth()
  const [contentBlocks, setContentBlocks] = useState<ContentBlock[]>([])
  const [loadingContent, setLoadingContent] = useState(true)

  useEffect(() => {
    async function loadContent() {
      try {
        const res = await fetch(`/api/${slug}/content`)
        const data = await res.json()
        if (res.ok && data.blocks) setContentBlocks(data.blocks)
      } catch {}
      setLoadingContent(false)
    }
    loadContent()
  }, [slug])

  const getBlock = (key: string) => contentBlocks.find(b => b.block_key === key)

  const heroBlock = getBlock('homepage-hero')
  const featuresBlock = getBlock('homepage-features')

  const { isFeatureEnabled } = useTenant()

  const allQuickLinks = [
    { href: `/${slug}/tickets`, emoji: '🎟️', label: 'Book Tickets', desc: 'Browse prices and book your visit', feature: 'tickets' },
    { href: `/${slug}/party`, emoji: '🎉', label: 'Birthday Parties', desc: 'Celebrate with unforgettable packages', feature: 'party' },
    { href: `/${slug}/school-trip`, emoji: '🏫', label: 'School Trips', desc: 'Fun educational field trips', feature: 'school_trip' },
    { href: `/${slug}/classes`, emoji: '🎨', label: 'Kids Classes', desc: 'Activity classes for all ages', feature: 'classes' },
    { href: `/${slug}/membership`, emoji: '👑', label: 'Membership', desc: 'Exclusive perks and savings', feature: 'membership' },
    { href: `/${slug}/vouchers`, emoji: '🎁', label: 'Gift Vouchers', desc: 'Give the gift of fun', feature: 'vouchers' },
  ]

  const quickLinks = allQuickLinks.filter(link => isFeatureEnabled(link.feature))

  const galleryImages = [
    { emoji: '🎠', label: 'Play Area' },
    { emoji: '🎨', label: 'Art Zone' },
    { emoji: '🏀', label: 'Sports' },
    { emoji: '🎪', label: 'Party Room' },
    { emoji: '🧩', label: 'Puzzle Corner' },
    { emoji: '🎭', label: 'Drama Zone' },
  ]

  // Feature-flag-aware CTAs
  const showTickets = isFeatureEnabled('tickets')
  const showParty = isFeatureEnabled('party')

  return (
    <div>
      {/* Hero Section */}
      <section style={{
        background: `linear-gradient(135deg, ${primaryColor} 0%, #cc5500 100%)`,
        color: 'white',
        padding: '80px 20px',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', top: '-50px', right: '-50px',
          fontSize: '200px', opacity: 0.08, transform: 'rotate(15deg)',
          pointerEvents: 'none',
        }}>
          🎪
        </div>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1 style={{
            fontSize: 'clamp(1.8rem, 5vw, 3rem)',
            fontWeight: 900,
            marginBottom: '15px',
            lineHeight: 1.2,
          }}>
            {heroBlock?.title || `Welcome to ${tenantConfig.name}`}
          </h1>
          <p style={{ fontSize: 'clamp(0.95rem, 2vw, 1.15rem)', opacity: 0.9, maxWidth: '600px', margin: '0 auto 30px', lineHeight: 1.6 }}>
            {heroBlock?.content || 'The ultimate indoor playground experience for kids and families. Safe, fun, and unforgettable adventures await!'}
          </p>
          <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>
            {showTickets && (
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
            )}
            {showParty && (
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
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '60px 20px', maxWidth: '1000px', margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontSize: 'clamp(1.4rem, 3vw, 1.8rem)', fontWeight: 800, marginBottom: '40px', color: '#222' }}>
          Why {tenantConfig.name}?
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '30px',
        }}>
          <FeatureCard icon="🎠" title="Safe & Clean" desc="Fully supervised play areas with regular sanitation and safety checks." />
          <FeatureCard icon="🎨" title="Creative Play" desc="Interactive zones designed to spark imagination and encourage social play." />
          <FeatureCard icon="🎉" title="Party Ready" desc="Host unforgettable birthday parties with dedicated party hosts and catering." />
          <FeatureCard icon="👨‍👩‍👧‍👦" title="Family Fun" desc="Activities for all ages. Parents can relax while kids play safely." />
          <FeatureCard icon="🏫" title="School Trips" desc="Educational and fun field trips designed for schools and daycare centers." />
          <FeatureCard icon="🎟️" title="Easy Booking" desc="Online ticket booking with instant confirmation." />
        </div>
      </section>

      {/* Quick Links */}
      <section style={{ padding: '40px 20px 60px', maxWidth: '1000px', margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontSize: 'clamp(1.4rem, 3vw, 1.8rem)', fontWeight: 800, marginBottom: '30px', color: '#222' }}>
          Explore
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '16px',
        }}>
          {quickLinks.map((link) => (
            <a key={link.href} href={link.href} style={{ textDecoration: 'none' }}>
              <div style={{
                background: 'white',
                borderRadius: '12px',
                padding: '20px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
                display: 'flex',
                alignItems: 'center',
                gap: '15px',
                border: '1px solid #f0f0f0',
                transition: 'transform 0.2s, box-shadow 0.2s',
              }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.1)' }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.06)' }}
              >
                <div style={{ fontSize: '32px', minWidth: '40px' }}>{link.emoji}</div>
                <div>
                  <div style={{ fontSize: '15px', fontWeight: 700, color: '#222' }}>{link.label}</div>
                  <div style={{ fontSize: '12px', color: '#888' }}>{link.desc}</div>
                </div>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Gallery */}
      <section style={{ padding: '40px 20px 60px', background: '#f9f9f9' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <h2 style={{ textAlign: 'center', fontSize: 'clamp(1.4rem, 3vw, 1.8rem)', fontWeight: 800, marginBottom: '10px', color: '#222' }}>
            Gallery
          </h2>
          <p style={{ textAlign: 'center', color: '#888', fontSize: '14px', marginBottom: '30px' }}>
            Take a peek at the fun!
          </p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
            gap: '15px',
          }}>
            {galleryImages.map((img, i) => (
              <div key={i} style={{
                background: 'white',
                borderRadius: '12px',
                padding: '25px 15px',
                textAlign: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                border: '1px solid #eee',
              }}>
                <div style={{ fontSize: '40px', marginBottom: '8px' }}>{img.emoji}</div>
                <div style={{ fontSize: '12px', fontWeight: 600, color: '#555' }}>{img.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{
        background: `linear-gradient(135deg, ${primaryColor} 0%, #cc5500 100%)`,
        color: 'white',
        padding: '50px 20px',
        textAlign: 'center',
      }}>
        <h2 style={{ fontSize: 'clamp(1.3rem, 3vw, 1.7rem)', fontWeight: 800, marginBottom: '10px' }}>
          Ready for an Adventure?
        </h2>
        <p style={{ opacity: 0.9, marginBottom: '25px' }}>
          Book your visit today and create unforgettable memories!
        </p>
        {showTickets && (
          <a
            href={`/${slug}/tickets`}
            style={{
              padding: '14px 36px',
              background: 'white',
              color: primaryColor,
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: 700,
              fontSize: '16px',
              display: 'inline-block',
            }}
          >
            Book Now →
          </a>
        )}
      </section>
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
