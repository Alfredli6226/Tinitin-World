import { supabase, serviceSupabase } from './supabase'

export type TenantConfig = {
  id: string
  name: string
  slug: string
  domain: string | null
  logo_url: string | null
  primary_color: string
  secondary_color: string
  feature_flags: Record<string, boolean>
  active: boolean
}

/**
 * Validates and formats a tenant slug.
 * Used for routing: [tenant] param should match the slug.
 */
export function formatTenantSlug(slug: string): string {
  return slug.toLowerCase().replace(/[^a-z0-9-]/g, '-')
}

/**
 * Fetches tenant config by slug from the database.
 * Uses the public (anon) client for frontend, service client for admin.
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

    return {
      id: data.id,
      name: data.name,
      slug: data.slug,
      domain: data.domain,
      logo_url: data.logo_url,
      primary_color: data.primary_color || '#FF6B00',
      secondary_color: data.secondary_color || '#333',
      feature_flags: (data.feature_flags as Record<string, boolean>) || {},
      active: data.active,
    }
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
      .eq('active', true)
      .single()

    if (error || !data) return null

    return {
      id: data.id,
      name: data.name,
      slug: data.slug,
      domain: data.domain,
      logo_url: data.logo_url,
      primary_color: data.primary_color || '#FF6B00',
      secondary_color: data.secondary_color || '#333',
      feature_flags: (data.feature_flags as Record<string, boolean>) || {},
      active: data.active,
    }
  } catch {
    return null
  }
}

/**
 * Fetches all active tenants.
 */
export async function getAllTenants(): Promise<TenantConfig[]> {
  try {
    const client = supabase()
    if (!client) return []

    const { data, error } = await client
      .from('tt_tenants')
      .select('*')
      .eq('active', true)
      .order('name')

    if (error || !data) return []

    return data.map((item: any) => ({
      id: item.id,
      name: item.name,
      slug: item.slug,
      domain: item.domain,
      logo_url: item.logo_url,
      primary_color: item.primary_color || '#FF6B00',
      secondary_color: item.secondary_color || '#333',
      feature_flags: (item.feature_flags as Record<string, boolean>) || {},
      active: item.active,
    }))
  } catch {
    return []
  }
}

/**
 * Default tenant config used as fallback when DB is not available.
 */
export function getDefaultTenantConfig(): TenantConfig {
  return {
    id: 'default',
    name: 'TiniTin Town',
    slug: 'tinitin-town',
    domain: null,
    logo_url: null,
    primary_color: '#FF6B00',
    secondary_color: '#333',
    feature_flags: {
      membership: true,
      vouchers: false,
      classes: false,
    },
    active: true,
  }
}
