import { getTenantBySlug, getDefaultTenantConfig, getTenantSettings } from '@/lib/tenant'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import TenantLayoutClient from './_layout-client'

type Props = {
  children: React.ReactNode
  params: Promise<{ tenant: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tenant: slug } = await params
  const tenantConfig = await getTenantBySlug(slug) ?? getDefaultTenantConfig()

  return {
    title: `${tenantConfig.name} - Indoor Playground`,
    description: `Welcome to ${tenantConfig.name}`,
    icons: tenantConfig.favicon_url ? {
      icon: tenantConfig.favicon_url,
    } : undefined,
  }
}

export default async function TenantLayout({ children, params }: Props) {
  const { tenant: slug } = await params
  const tenantConfig = await getTenantBySlug(slug)

  if (!tenantConfig) {
    // Fallback to default config if DB is not available
    return (
      <div
        style={
          {
            '--tenant-primary': '#FF6B00',
            '--tenant-secondary': '#333',
            minHeight: '100vh',
          } as React.CSSProperties
        }
      >
        <nav style={{
          background: '#333',
          color: 'white',
          padding: '0 20px',
          height: '60px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'sticky',
          top: 0,
          zIndex: 50,
        }}>
          <span style={{ fontWeight: 700, fontSize: '18px' }}>TiniTin Town</span>
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <a href={`/${slug}`} style={{ color: 'white', textDecoration: 'none', fontSize: '14px' }}>Home</a>
            <a href={`/${slug}/tickets`} style={{ color: 'white', textDecoration: 'none', fontSize: '14px' }}>Tickets</a>
            <a href={`/${slug}/restaurant`} style={{ color: 'white', textDecoration: 'none', fontSize: '14px' }}>Restaurant</a>
            <a href={`/${slug}/merch`} style={{ color: 'white', textDecoration: 'none', fontSize: '14px' }}>Merch</a>
            <a href={`/${slug}/party`} style={{ color: 'white', textDecoration: 'none', fontSize: '14px' }}>Party</a>
            <a href={`/${slug}/school-trip`} style={{ color: 'white', textDecoration: 'none', fontSize: '14px' }}>School Trip</a>
          </div>
        </nav>
        <main>{children}</main>
      </div>
    )
  }

  // Load additional settings from tt_config
  const settings = await getTenantSettings(tenantConfig.id)

  return (
    <TenantLayoutClient
      slug={slug}
      tenantConfig={tenantConfig}
      settings={settings}
    >
      {children}
    </TenantLayoutClient>
  )
}
