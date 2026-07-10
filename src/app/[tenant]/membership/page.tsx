'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useCustomerAuth } from '@/lib/customer-auth-context'
import { useTenant } from '@/lib/tenant-context'
import ComingSoon from '@/components/tenant/ComingSoon'

type MembershipPackage = {
  id: string
  name: string
  slug: string
  description: string | null
  price: number
  duration_days: number | null
  max_visits: number | null
  includes_guardian: boolean
  features: string[] | null
}

type Membership = {
  id: string
  status: string
  start_date: string
  end_date: string | null
  tt_packages: { name: string; description: string; price: number; duration_days: number; max_visits: number }
}

const primaryColor = '#FF6B00'

const TIER_DATA = {
  basic: { title: 'Basic', emoji: '⭐', popular: false, features: ['10% off tickets', 'Free entry for guardian', 'Priority booking', 'Birthday discount'], },
  premium: { title: 'Premium', emoji: '🌟', popular: true, features: ['20% off tickets', 'Free entry for guardian', 'Priority booking', '10% off parties', 'Free goodie bag', 'Early access to events', 'Exclusive member days'], },
  vip: { title: 'VIP', emoji: '👑', popular: false, features: ['30% off all services', 'Unlimited guardian entry', 'VIP queue', 'Free party add-ons', 'Free classes monthly', 'Priority event invites', 'VIP parking', 'Personal concierge'], },
}

export default function MembershipPage() {
  const params = useParams()
  const router = useRouter()
  const slug = params.tenant as string
  const { user } = useCustomerAuth()
  const { isFeatureEnabled, primaryColor } = useTenant()

  if (!isFeatureEnabled('membership')) {
    return <ComingSoon featureName="Membership" primaryColor={primaryColor} icon="👑" />
  }

  const [membershipPkgs, setMembershipPkgs] = useState<MembershipPackage[]>([])
  const [myMemberships, setMyMemberships] = useState<Membership[]>([])
  const [loading, setLoading] = useState(true)
  const [purchasing, setPurchasing] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/${slug}/memberships`)
        const data = await res.json()
        if (res.ok && data.packages) setMembershipPkgs(data.packages)
      } catch {}
      if (user) {
        try {
          const res = await fetch(`/api/${slug}/memberships?customer_id=${user.id}`)
          const data = await res.json()
          if (res.ok && data.memberships) setMyMemberships(data.memberships)
        } catch {}
      }
      setLoading(false)
    }
    load()
  }, [slug, user])

  const handlePurchase = async (pkgId: string) => {
    if (!user) {
      router.push(`/${slug}/login?redirect=/${slug}/membership`)
      return
    }
    setPurchasing(true)
    setMessage('')
    try {
      const res = await fetch(`/api/${slug}/memberships`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customer_id: user.id, package_id: pkgId }),
      })
      const data = await res.json()
      if (res.ok) {
        setMessage('✅ Membership activated! Welcome aboard!')
        const refresh = await fetch(`/api/${slug}/memberships?customer_id=${user.id}`)
        const refreshData = await refresh.json()
        if (refresh.ok && refreshData.memberships) setMyMemberships(refreshData.memberships)
      } else {
        setMessage(data.error || 'Failed to purchase membership')
      }
    } catch {
      setMessage('Failed to purchase. Please try again.')
    }
    setPurchasing(false)
  }

  const packages = membershipPkgs.length > 0 ? membershipPkgs : []

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '40px 20px' }}>
      <h1 style={{ fontSize: 'clamp(1.5rem, 4vw, 2rem)', fontWeight: 800, marginBottom: '10px', color: '#222' }}>
        👑 Membership
      </h1>
      <p style={{ color: '#666', marginBottom: '30px' }}>
        Unlock exclusive benefits and savings with a membership!
      </p>

      {message && (
        <div style={{
          padding: '12px 16px', borderRadius: '8px', marginBottom: '20px',
          background: message.startsWith('✅') ? '#e8f5e9' : '#fff0f0',
          color: message.startsWith('✅') ? '#2e7d32' : '#d32f2f', fontSize: '13px',
        }}>
          {message}
        </div>
      )}

      {/* My Membership */}
      {myMemberships.length > 0 && (
        <div style={{
          background: `linear-gradient(135deg, ${primaryColor} 0%, #cc5500 100%)`,
          color: 'white', borderRadius: '16px', padding: '30px', marginBottom: '30px',
        }}>
          <div style={{ fontSize: '28px', marginBottom: '5px' }}>👑</div>
          <h2 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '5px' }}>Your Membership</h2>
          {myMemberships.map(m => (
            <div key={m.id}>
              <p style={{ fontSize: '14px', opacity: 0.9 }}>
                {m.tt_packages?.name || 'Active Member'} · Status: <strong>{m.status}</strong>
              </p>
              {m.end_date && (
                <p style={{ fontSize: '13px', opacity: 0.8 }}>
                  Valid until {new Date(m.end_date).toLocaleDateString('en-MY')}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Plans */}
      {packages.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
          {packages.map((pkg, idx) => (
            <div key={pkg.id} style={{
              background: 'white', borderRadius: '16px', padding: '30px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
              border: `2px solid ${idx === 1 ? primaryColor : '#eee'}`,
              position: 'relative',
              display: 'flex', flexDirection: 'column',
            }}>
              {idx === 1 && (
                <div style={{
                  position: 'absolute', top: '-12px', right: '20px',
                  background: primaryColor, color: 'white',
                  padding: '4px 14px', borderRadius: '20px',
                  fontSize: '11px', fontWeight: 700,
                }}>
                  POPULAR
                </div>
              )}
              <div style={{ fontSize: '36px', marginBottom: '10px' }}>
                {idx === 0 ? '⭐' : idx === 1 ? '🌟' : '👑'}
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#222', marginBottom: '5px' }}>{pkg.name}</h3>
              <p style={{ fontSize: '13px', color: '#888', marginBottom: '15px', flex: 1 }}>
                {pkg.description || `Great value membership plan`}
              </p>
              <div style={{ fontSize: '32px', fontWeight: 800, color: primaryColor, marginBottom: '20px' }}>
                RM {pkg.price}
                {pkg.duration_days && (
                  <span style={{ fontSize: '14px', fontWeight: 600, color: '#999' }}>
                    /{pkg.duration_days >= 365 ? 'year' : pkg.duration_days >= 30 ? 'month' : `${pkg.duration_days} days`}
                  </span>
                )}
              </div>
              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 20px', flex: 1 }}>
                {(pkg.features || (TIER_DATA as any)[pkg.slug]?.features || ['Member benefits']).map((f: string, i: number) => (
                  <li key={i} style={{ padding: '5px 0', fontSize: '13px', color: '#555', borderBottom: '1px solid #f5f5f5' }}>
                    ✓ {typeof f === 'string' ? f : f}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => handlePurchase(pkg.id)}
                disabled={purchasing || myMemberships.some(m => m.status === 'active')}
                style={{
                  width: '100%', padding: '12px',
                  background: purchasing ? '#ccc' : primaryColor,
                  color: 'white', border: 'none', borderRadius: '8px',
                  fontWeight: 700, fontSize: '15px',
                  cursor: purchasing ? 'not-allowed' : 'pointer',
                }}
              >
                {purchasing ? 'Processing...' : user ? 'Get This Plan' : 'Login to Join'}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Tier comparison table (static fallback) */}
          <div style={{ overflowX: 'auto', marginBottom: '30px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr>
                  {Object.entries(TIER_DATA).map(([key, tier]) => (
                    <th key={key} style={{
                      padding: '15px', textAlign: 'center',
                      background: tier.popular ? `${primaryColor}10` : '#f9f9f9',
                      borderBottom: tier.popular ? `3px solid ${primaryColor}` : '3px solid #eee',
                    }}>
                      <div style={{ fontSize: '28px', marginBottom: '5px' }}>{tier.emoji}</div>
                      <div style={{ fontWeight: 800, color: '#222', fontSize: '16px' }}>{tier.title}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TIER_DATA.basic.features.map((_, featIdx) => (
                  <tr key={featIdx}>
                    {Object.entries(TIER_DATA).map(([key, tier]) => (
                      <td key={key} style={{
                        padding: '12px 15px', textAlign: 'center', borderBottom: '1px solid #f0f0f0',
                        color: (tier.features[featIdx] || '').startsWith('-') ? '#ccc' : '#555',
                      }}>
                        {tier.features[featIdx] ? `✓ ${tier.features[featIdx]}` : '—'}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  {Object.entries(TIER_DATA).map(([key, tier]) => (
                    <td key={key} style={{ padding: '20px 15px', textAlign: 'center' }}>
                      <button onClick={() => {
                        if (!user) { router.push(`/${slug}/login?redirect=/${slug}/membership`); return }
                      }} style={{
                        padding: '10px 24px',
                        background: key === 'premium' ? primaryColor : '#f5f5f5',
                        color: key === 'premium' ? 'white' : '#555',
                        border: key === 'premium' ? 'none' : '1px solid #ddd',
                        borderRadius: '6px', fontWeight: 700, cursor: 'pointer', fontSize: '14px',
                      }}>
                        {user ? 'Choose Plan' : 'Login'}
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Benefits */}
      <section style={{
        background: 'white', borderRadius: '16px', padding: '30px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
      }}>
        <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '20px', color: '#222' }}>
          🎁 Membership Benefits
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
          {[
            { emoji: '💰', title: 'Discounts', desc: 'Save on tickets, parties, and more' },
            { emoji: '🎫', title: 'Priority Booking', desc: 'Get early access to popular slots' },
            { emoji: '🎂', title: 'Birthday Perks', desc: 'Special birthday discounts and treats' },
            { emoji: '🎪', title: 'Exclusive Events', desc: 'Member-only events and play sessions' },
            { emoji: '🎁', title: 'Freebies', desc: 'Goodie bags and free add-ons' },
            { emoji: '👨‍👩‍👧‍👦', title: 'Family-Friendly', desc: 'Includes guardian entry' },
          ].map((benefit, i) => (
            <div key={i} style={{
              padding: '16px', borderRadius: '10px', background: '#f9f9f9',
              textAlign: 'center',
            }}>
              <div style={{ fontSize: '28px', marginBottom: '8px' }}>{benefit.emoji}</div>
              <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#222', marginBottom: '4px' }}>{benefit.title}</h4>
              <p style={{ fontSize: '12px', color: '#888', margin: 0 }}>{benefit.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
