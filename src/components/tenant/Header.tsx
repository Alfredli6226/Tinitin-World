'use client'

import { useState, useEffect } from 'react'
import { useCustomerAuth } from '@/lib/customer-auth-context'

type HeaderProps = {
  tenant: string
  tenantName: string
  primaryColor: string
  secondaryColor: string
  logoUrl?: string | null
}

export default function Header({ tenant, tenantName, primaryColor, secondaryColor, logoUrl }: HeaderProps) {
  const { user, logout } = useCustomerAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navLinks = [
    { href: `/${tenant}`, label: 'Home' },
    { href: `/${tenant}/tickets`, label: 'Tickets' },
    { href: `/${tenant}/party`, label: 'Party' },
    { href: `/${tenant}/school-trip`, label: 'School Trip' },
    { href: `/${tenant}/classes`, label: 'Classes' },
    { href: `/${tenant}/membership`, label: 'Membership' },
    { href: `/${tenant}/vouchers`, label: 'Vouchers' },
  ]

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
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ display: 'none', gap: '16px', alignItems: 'center' }} className="md-flex">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                style={{ color: 'rgba(255,255,255,0.85)', textDecoration: 'none', fontSize: '14px', fontWeight: 500, transition: 'color 0.2s' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = 'white')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.85)')}
              >
                {link.label}
              </a>
            ))}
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

      <style jsx>{`
        @media (min-width: 768px) {
          .md-flex { display: flex !important; }
          .md-hidden { display: none !important; }
        }
      `}</style>
    </>
  )
}
