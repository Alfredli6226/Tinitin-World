'use client'

import { createContext, useContext, type ReactNode } from 'react'
import type { TenantConfig, TenantSettings } from './tenant'

type TenantContextValue = {
  slug: string
  tenant: TenantConfig
  settings: TenantSettings
  isFeatureEnabled: (feature: string) => boolean
  primaryColor: string
  secondaryColor: string
}

const TenantContext = createContext<TenantContextValue | null>(null)

export function TenantProvider({
  children,
  slug,
  tenant,
  settings,
}: {
  children: ReactNode
  slug: string
  tenant: TenantConfig
  settings: TenantSettings
}) {
  const primaryColor = tenant.primary_color || '#FF6B00'
  const secondaryColor = tenant.secondary_color || '#333'

  const featureFlags = {
    ...tenant.feature_flags,
  }

  const value: TenantContextValue = {
    slug,
    tenant,
    settings,
    isFeatureEnabled: (feature: string) => featureFlags[feature] === true,
    primaryColor,
    secondaryColor,
  }

  return (
    <TenantContext.Provider value={value}>
      {children}
    </TenantContext.Provider>
  )
}

export function useTenant(): TenantContextValue {
  const ctx = useContext(TenantContext)
  if (!ctx) {
    throw new Error('useTenant must be used within a TenantProvider')
  }
  return ctx
}
