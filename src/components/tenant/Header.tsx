'use client'

import { useState, useEffect } from 'react'
import { useCustomerAuth } from '@/lib/customer-auth-context'
import { useCart } from '@/lib/cart-context'
import { useTenant } from '@/lib/tenant-context'
import CartDrawer from './CartDrawer'

type HeaderProps = {
  tenant: string
  tenantName: string
  primaryColor: string
  secondaryColor: string
  logoUrl?: string | null
}

export default function Header({ tenant, tenantName, primaryColor, secondaryColor, logoUrl }: HeaderProps) {
  const { user, logout } = useCustomerAuth()
  const { count } = useCart()
  const { isFeatureEnabled } = useTenant()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const allNavLinks = [
    { href: `/${tenant}`, label: 'Home', feature: '' },
    { href: `/${tenant}/tickets`, label: 'Tickets', feature: 'tickets' },
    { href: `/${tenant}/restaurant`, label: 'Restaurant', feature: 'restaurant' },
    { href: `/${tenant}/merch`, label: 'Merch', feature: 'merch' },
    { href: `/${tenant}/party`, label: 'Party', feature: 'party' },
    { href: `/${tenant}/school-trip`, label: 'School Trip', feature: 'school_trip' },
    { href: `/${tenant}/classes`, label: 'Classes', feature: 'classes' },
    { href: `/${tenant}/membership`, label: 'Membership', feature: 'membership' },
    { href: `/${tenant}/vouchers`, label: 'Vouchers', feature: 'vouchers' },
  ]

  const navLinks = allNavLinks.filter(l => !l.feature || isFeatureEnabled(l.feature))

  return (
    <>
      <nav style={{
        background: scrolled ? secondaryColor : secondaryColor,
        color: 'white',
        padding: '0 20px',
        height: '60px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        transition: 'box-shadow 0.2s',
        boxShadow: scrolled ? '0 2px 10px rgba(0,0,0,0.2)' : 'none',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {logoUrl && <img src={logoUrl} alt={tenantName} style={{ height: '35px' }} />}
          <a href={`/${tenant}`} style={{ color: 'white', textDecoration: 'none' }}>
            <span style={{ fontWeight: 700, fontSize: '18px' }}>{tenantName}</span>
          </a>
        </div>

        {/* Desktop nav */}
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div style={{ display: 'none', gap: '12px', alignItems: 'center' }} className="md-flex">
            {navLinks.slice(0, 5).map((link) => (
              <a
                key={link.href}
                href={link.href}
                style={{ color: 'rgba(255,255,255,0.85)', textDecoration: 'none', fontSize: '13px', fontWeight: 500, transition: 'color 0.2s', whiteSpace: 'nowrap' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = 'white')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.85)')}
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Cart icon */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setCartOpen(true)}
              style={{
                background: 'rgba(255,255,255,0.15)', color: 'white', border: 'none',
                borderRadius: '50%', width: '38px', height: '38px',
                cursor: 'pointer', fontSize: '18px', display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                position: 'relative',
              }}
              title="Cart"
            >
              🛒
              {count > 0 && (
                <span style={{
                  position: 'absolute', top: '-4px', right: '-4px',
                  background: '#d32f2f', color: 'white', borderRadius: '50%',
                  width: '18px', height: '18px', fontSize: '10px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700,
                }}>
                  {count}
                </span>
              )}
            </button>
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {user ? (
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', opacity: 0.8 }}>{user.name}</span>
                <button
                  onClick={logout}
                  style={{
                    padding: '5px 12px', background: 'rgba(255,255,255,0.15)',
                    border: '1px solid rgba(255,255,255,0.3)', borderRadius: '5px',
                    color: 'white', cursor: 'pointer', fontSize: '12px', fontWeight: 600,
                  }}
                >
                  Logout
                </button>
              </div>
            ) : (
              <a
                href={`/${tenant}/login`}
                style={{
                  padding: '6px 16px', background: primaryColor,
                  color: 'white', borderRadius: '6px', textDecoration: 'none',
                  fontSize: '13px', fontWeight: 600,
                }}
              >
                Login
              </a>
            )}
          </div>
          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            style={{
              display: 'none', background: 'none', border: 'none', color: 'white',
              cursor: 'pointer', fontSize: '24px', padding: '4px',
            }}
            className="md-hidden"
          >
            {mobileOpen ? '✕' : '☰'}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div style={{
          position: 'fixed', top: '60px', left: 0, right: 0,
          background: secondaryColor, zIndex: 49, padding: '10px 20px',
          boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
        }} className="md-hidden">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              style={{ display: 'block', color: 'white', textDecoration: 'none', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.1)' }}
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </a>
          ))}
        </div>
      )}

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        primaryColor={primaryColor}
      />

      <style jsx>{`
        @media (min-width: 768px) {
          .md-flex { display: flex !important; }
          .md-hidden { display: none !important; }
        }
      `}</style>
    </>
  )
}
