'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { AuthProvider, useAuth, type AdminRole } from '@/lib/auth-context'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AdminShell>{children}</AdminShell>
    </AuthProvider>
  )
}

type NavItem = {
  label: string
  href: string
  icon: string
  minRole: AdminRole
}

const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: '📊', minRole: 'staff' },
  { label: 'CMS Editor', href: '/admin/cms-editor', icon: '📝', minRole: 'admin' },
  { label: 'Tickets', href: '/admin/tickets', icon: '🎟️', minRole: 'admin' },
  { label: 'Packages', href: '/admin/packages', icon: '📦', minRole: 'admin' },
  { label: 'Customers', href: '/admin/customers', icon: '👥', minRole: 'staff' },
  { label: 'Promotions', href: '/admin/promotions', icon: '🏷️', minRole: 'admin' },
  { label: 'Menu', href: '/admin/menu', icon: '🍽️', minRole: 'admin' },
  { label: 'Merch', href: '/admin/merch', icon: '🛍️', minRole: 'admin' },
  { label: 'Orders', href: '/admin/orders', icon: '📋', minRole: 'staff' },
  { label: 'Settings', href: '/admin/settings', icon: '⚙️', minRole: 'super_admin' },
]

function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout, hasRole, isSuperAdmin } = useAuth()
  const pathname = usePathname()
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [tenants, setTenants] = useState<{ id: string; name: string; slug: string }[]>([])
  const [currentTenantSlug, setCurrentTenantSlug] = useState('')

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  // Load tenants for super_admin
  useEffect(() => {
    if (isSuperAdmin) {
      fetch('/api/admin/tenants')
        .then(r => r.json())
        .then(data => {
          if (data.tenants) {
            setTenants(data.tenants.map((t: any) => ({ id: t.id, name: t.name, slug: t.slug })))
          }
        })
        .catch(() => {})
    }
  }, [isSuperAdmin])

  const handleNavClick = useCallback(() => {
    if (window.innerWidth < 768) setSidebarOpen(false)
  }, [])

  const handleTenantSwitch = useCallback((slug: string) => {
    setCurrentTenantSlug(slug)
  }, [])

  if (pathname === '/admin/login') {
    return <>{children}</>
  }

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/admin/login')
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'white', fontSize: '18px' }}>Loading...</div>
      </div>
    )
  }

  if (!user) return null

  const filteredNav = navItems.filter(item => hasRole(item.minRole))

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f5f5f5' }}>
      {isMobile && (
        <>
          {sidebarOpen && (
            <div
              onClick={() => setSidebarOpen(false)}
              style={{
                position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
                zIndex: 99,
              }}
            />
          )}
          <button
            onClick={() => setSidebarOpen(prev => !prev)}
            style={{
              position: 'fixed', top: '12px', left: sidebarOpen ? '252px' : '12px',
              zIndex: 101,
              width: '40px', height: '40px', borderRadius: '8px',
              background: '#111', border: '1px solid rgba(255,255,255,0.1)',
              color: 'white', fontSize: '20px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'left 0.3s ease',
            }}
          >
            {sidebarOpen ? '✕' : '☰'}
          </button>
        </>
      )}

      <aside style={{
        width: sidebarOpen ? '240px' : isMobile ? '0px' : '60px',
        background: '#111',
        color: 'white',
        transition: 'width 0.3s ease',
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        top: 0,
        left: 0,
        bottom: 0,
        zIndex: 100,
        overflow: 'hidden',
      }}
        onMouseEnter={() => !isMobile && setSidebarOpen(true)}
        onMouseLeave={() => !isMobile && setSidebarOpen(false)}
      >
        <div style={{
          padding: sidebarOpen ? '20px' : '10px',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          minHeight: '70px',
        }}>
          <div style={{
            width: '35px',
            height: '35px',
            minWidth: '35px',
            background: '#FF6B00',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px',
          }}>
            🎪
          </div>
          {sidebarOpen && (
            <span style={{ fontWeight: 700, fontSize: '14px', whiteSpace: 'nowrap' }}>TiniTin Admin</span>
          )}
        </div>

        {/* Tenant Switcher (super_admin only) */}
        {sidebarOpen && isSuperAdmin && tenants.length > 0 && (
          <div style={{
            padding: '10px 12px',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
          }}>
            <select
              value={currentTenantSlug}
              onChange={e => handleTenantSwitch(e.target.value)}
              style={{
                width: '100%',
                padding: '6px 10px',
                borderRadius: '6px',
                border: '1px solid rgba(255,255,255,0.2)',
                background: 'rgba(255,255,255,0.1)',
                color: 'white',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                outline: 'none',
              }}
            >
              {tenants.map(t => (
                <option key={t.id} value={t.slug} style={{ background: '#222', color: 'white' }}>
                  🏪 {t.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <nav style={{ flex: 1, padding: sidebarOpen ? '15px 10px' : '15px 5px', overflowY: 'auto' }}>
          {sidebarOpen ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {filteredNav.map(item => {
                const active = pathname !== null && (pathname === item.href || pathname.startsWith(item.href + '/'))
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={handleNavClick}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '10px 12px',
                      borderRadius: '6px',
                      textDecoration: 'none',
                      color: active ? '#FF6B00' : 'rgba(255,255,255,0.7)',
                      background: active ? 'rgba(255,107,0,0.1)' : 'transparent',
                      fontSize: '14px',
                      fontWeight: active ? 600 : 400,
                      transition: 'all 0.2s',
                    }}
                  >
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                )
              })}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
              {filteredNav.map(item => {
                const active = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={item.label}
                    onClick={handleNavClick}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '40px',
                      height: '40px',
                      borderRadius: '6px',
                      textDecoration: 'none',
                      fontSize: '18px',
                      background: active ? 'rgba(255,107,0,0.15)' : 'transparent',
                      transition: 'all 0.2s',
                    }}
                  >
                    {item.icon}
                  </Link>
                )
              })}
            </div>
          )}
        </nav>

        <div style={{
          borderTop: '1px solid rgba(255,255,255,0.1)',
          padding: sidebarOpen ? '15px' : '10px',
        }}>
          {sidebarOpen ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '32px', height: '32px', borderRadius: '50%',
                background: '#FF6B00', display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: '14px', fontWeight: 700, color: 'white', minWidth: '32px',
              }}>
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <div style={{ fontSize: '13px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</div>
                <div style={{ fontSize: '11px', color: '#FF6B00', textTransform: 'uppercase' }}>{user.role.replace('_', ' ')}</div>
              </div>
              <button onClick={logout} style={{
                background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)',
                cursor: 'pointer', fontSize: '18px', padding: '4px',
              }} title="Logout">🚪</button>
            </div>
          ) : (
            <button onClick={logout} style={{
              width: '40px', height: '40px', borderRadius: '6px',
              background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)',
              cursor: 'pointer', fontSize: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto',
            }} title="Logout">🚪</button>
          )}
        </div>
      </aside>

      <div style={{
        marginLeft: isMobile ? '0px' : '60px',
        flex: 1,
        minHeight: '100vh',
        transition: 'margin-left 0.3s ease',
      }}>
        {children}
      </div>
    </div>
  )
}
