'use client'

import { CustomerAuthProvider } from '@/lib/customer-auth-context'
import { CartProvider } from '@/lib/cart-context'
import Header from '@/components/tenant/Header'
import Footer from '@/components/tenant/Footer'
import type { TenantConfig } from '@/lib/tenant'

type Props = {
  children: React.ReactNode
  slug: string
  tenantConfig: TenantConfig
}

export default function TenantLayoutClient({ children, slug, tenantConfig }: Props) {
  const primaryColor = tenantConfig.primary_color || '#FF6B00'
  const secondaryColor = tenantConfig.secondary_color || '#333'

  return (
    <CustomerAuthProvider tenant={slug}>
      <CartProvider>
      <div
        style={
          {
            '--tenant-primary': primaryColor,
            '--tenant-secondary': secondaryColor,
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
        <Footer tenantName={tenantConfig.name} primaryColor={primaryColor} />
      </div>
      </CartProvider>
    </CustomerAuthProvider>
  )
}
