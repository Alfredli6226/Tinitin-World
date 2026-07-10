import { supabase, serviceSupabase } from './supabase'

export type TenantConfig = {
  id: string
  name: string
  slug: string
  domain: string | null
  logo_url: string | null
  favicon_url: string | null
  primary_color: string
  secondary_color: string
  feature_flags: Record<string, boolean>
  domain_verified: boolean
  contact_phone: string | null
  contact_email: string | null
  contact_address: string | null
  social_links: Record<string, string>
  hours_of_operation: Record<string, { open: string; close: string; closed: boolean }>
  active: boolean
}

export type TenantSettings = {
  hours: Record<string, { open: string; close: string; closed: boolean }>
  contact: { phone: string; email: string; address: string }
  payment_gateway: string
  social_links: Record<string, string>
}

export type FeatureFlags = Record<string, boolean>

export type SeoSettings = {
  meta_title: string
  meta_description: string
  og_image: string
}

const DEFAULT_FEATURE_FLAGS: FeatureFlags = {
  tickets: true,
  party: true,
  school_trip: true,
  classes: false,
  membership: true,
  vouchers: false,
  restaurant: true,
  merch: true,
}

const DEFAULT_TENANT_SETTINGS: TenantSettings = {
  hours: {
    monday: { open: '09:00', close: '18:00', closed: false },
    tuesday: { open: '09:00', close: '18:00', closed: false },
    wednesday: { open: '09:00', close: '18:00', closed: false },
    thursday: { open: '09:00', close: '18:00', closed: false },
    friday: { open: '09:00', close: '18:00', closed: false },
    saturday: { open: '10:00', close: '20:00', closed: false },
    sunday: { open: '10:00', close: '18:00', closed: false },
  },
  contact: { phone: '+6012-345 6789', email: 'info@tenant.com', address: 'Kuala Lumpur, Malaysia' },
  payment_gateway: 'simulated',
  social_links: { facebook: '', instagram: '', tiktok: '' },
}

/**
 * Formats a tenant slug.
 */
export function formatTenantSlug(slug: string): string {
  return slug.toLowerCase().replace(/[^a-z0-9-]/g, '-')
}

/**
 * Maps a DB row to TenantConfig.
 */
function mapTenantRow(data: any): TenantConfig {
  return {
    id: data.id,
    name: data.name,
    slug: data.slug,
    domain: data.domain || null,
    logo_url: data.logo_url || null,
    favicon_url: data.favicon_url || null,
    primary_color: data.primary_color || '#FF6B00',
    secondary_color: data.secondary_color || '#333',
    feature_flags: (data.feature_flags as Record<string, boolean>) || { ...DEFAULT_FEATURE_FLAGS },
    domain_verified: data.domain_verified || false,
    contact_phone: data.contact_phone || null,
    contact_email: data.contact_email || null,
    contact_address: data.contact_address || null,
    social_links: (data.social_links as Record<string, string>) || {},
    hours_of_operation: (data.hours_of_operation as Record<string, { open: string; close: string; closed: boolean }>) || {},
    active: data.active,
  }
}

/**
 * Fetches tenant config by slug from the database.
 */
export async function getTenantBySlug(slug: string, useServiceRole = false): Promise<TenantConfig | null> {
  try {
    const client = useServiceRole ? serviceSupabase() : supabase()
    if (!client) return null

    const { data, error } = await client
      .from('tt_tenants')
      .select('*')
      .eq('slug', slug)
      .eq('active', true)
      .single()

    if (error || !data) return null
    return mapTenantRow(data)
  } catch {
    return null
  }
}

/**
 * Fetches tenant config by ID.
 */
export async function getTenantById(id: string, useServiceRole = false): Promise<TenantConfig | null> {
  try {
    const client = useServiceRole ? serviceSupabase() : supabase()
    if (!client) return null

    const { data, error } = await client
      .from('tt_tenants')
      .select('*')
      .eq('id', id)
      .single()

    if (error || !data) return null
    return mapTenantRow(data)
  } catch {
    return null
  }
}

/**
 * Fetches all tenants (admin use).
 */
export async function getAllTenants(includeInactive = false): Promise<TenantConfig[]> {
  try {
    const client = serviceSupabase()
    if (!client) return []

    let query = client.from('tt_tenants').select('*')
    if (!includeInactive) {
      query = query.eq('active', true)
    }
    const { data, error } = await query.order('name')

    if (error || !data) return []
    return data.map(mapTenantRow)
  } catch {
    return []
  }
}

/**
 * Default tenant config used as fallback.
 */
export function getDefaultTenantConfig(): TenantConfig {
  return {
    id: 'default',
    name: 'TiniTin Town',
    slug: 'tinitin-town',
    domain: null,
    logo_url: null,
    favicon_url: null,
    primary_color: '#FF6B00',
    secondary_color: '#333',
    feature_flags: { ...DEFAULT_FEATURE_FLAGS },
    domain_verified: false,
    contact_phone: null,
    contact_email: null,
    contact_address: null,
    social_links: {},
    hours_of_operation: {},
    active: true,
  }
}

// ============================================================
// TENANT CONFIG SERVICE (tt_config table)
// ============================================================

/**
 * Get tenant settings from tt_config.
 */
export async function getTenantSettings(tenantId: string): Promise<TenantSettings> {
  try {
    const sb = serviceSupabase()
    if (!sb) return { ...DEFAULT_TENANT_SETTINGS }

    const { data, error } = await sb
      .from('tt_config')
      .select('value')
      .eq('tenant_id', tenantId)
      .eq('key', 'tenant_settings')
      .single()

    if (error || !data) return { ...DEFAULT_TENANT_SETTINGS }
    return data.value as TenantSettings
  } catch {
    return { ...DEFAULT_TENANT_SETTINGS }
  }
}

/**
 * Get feature flags from tt_config (merged with tenant-level flags).
 */
export async function getFeatureFlags(tenantId: string): Promise<FeatureFlags> {
  try {
    const sb = serviceSupabase()
    if (!sb) return { ...DEFAULT_FEATURE_FLAGS }

    const { data, error } = await sb
      .from('tt_config')
      .select('value')
      .eq('tenant_id', tenantId)
      .eq('key', 'feature_flags')
      .single()

    if (error || !data) return { ...DEFAULT_FEATURE_FLAGS }
    return { ...DEFAULT_FEATURE_FLAGS, ...(data.value as FeatureFlags) }
  } catch {
    return { ...DEFAULT_FEATURE_FLAGS }
  }
}

/**
 * Get SEO settings from tt_config.
 */
export async function getSeoSettings(tenantId: string): Promise<SeoSettings> {
  try {
    const sb = serviceSupabase()
    if (!sb) return { meta_title: '', meta_description: '', og_image: '' }

    const { data, error } = await sb
      .from('tt_config')
      .select('value')
      .eq('tenant_id', tenantId)
      .eq('key', 'seo')
      .single()

    if (error || !data) return { meta_title: '', meta_description: '', og_image: '' }
    return data.value as SeoSettings
  } catch {
    return { meta_title: '', meta_description: '', og_image: '' }
  }
}

/**
 * Check if a specific feature is enabled for a tenant.
 */
export async function isFeatureEnabled(tenantId: string, feature: string): Promise<boolean> {
  const flags = await getFeatureFlags(tenantId)
  return flags[feature] === true
}

export { DEFAULT_FEATURE_FLAGS, DEFAULT_TENANT_SETTINGS }
