'use client'

import { CustomerAuthProvider } from '@/lib/customer-auth-context'
import { CartProvider } from '@/lib/cart-context'
import { TenantProvider } from '@/lib/tenant-context'
import Header from '@/components/tenant/Header'
import Footer from '@/components/tenant/Footer'
import type { TenantConfig, TenantSettings } from '@/lib/tenant'

type Props = {
  children: React.ReactNode
  slug: string
  tenantConfig: TenantConfig
  settings?: TenantSettings
}

export default function TenantLayoutClient({ children, slug, tenantConfig, settings }: Props) {
  const defaultSettings: TenantSettings = {
    hours: {},
    contact: { phone: '', email: '', address: '' },
    payment_gateway: 'simulated',
    social_links: {},
  }

  const resolvedSettings = settings || defaultSettings
  const primaryColor = tenantConfig.primary_color || '#FF6B00'
  const secondaryColor = tenantConfig.secondary_color || '#333'

  return (
    <CustomerAuthProvider tenant={slug}>
      <CartProvider>
        <TenantProvider slug={slug} tenant={tenantConfig} settings={resolvedSettings}>
          <div
            style={
              {
                '--tenant-primary': primaryColor,
                '--tenant-secondary': secondaryColor,
                '--tenant-primary-rgb': hexToRgb(primaryColor),
                minHeight: '100vh',
              } as React.CSSProperties
            }
          >
            <Header
              tenant={slug}
              tenantName={tenantConfig.name}
              primaryColor={primaryColor}
              secondaryColor={secondaryColor}
              logoUrl={tenantConfig.logo_url}
            />
            <main>{children}</main>
            <Footer
              tenantName={tenantConfig.name}
              primaryColor={primaryColor}
              contact={resolvedSettings.contact}
              socialLinks={resolvedSettings.social_links}
            />
          </div>
        </TenantProvider>
      </CartProvider>
    </CustomerAuthProvider>
  )
}

function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
    : '255, 107, 0'
}
