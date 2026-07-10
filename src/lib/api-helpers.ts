import { serviceSupabase } from './supabase'

/**
 * Get tenant ID from slug. Returns null if not found.
 */
export async function getTenantId(slug: string): Promise<string | null> {
  try {
    const sb = serviceSupabase()
    if (!sb) return null
    const { data } = await sb.from('tt_tenants').select('id').eq('slug', slug).single()
    return data?.id || null
  } catch {
    return null
  }
}

/**
 * Get tenant slug from ID.
 */
export async function getTenantSlug(id: string): Promise<string | null> {
  try {
    const sb = serviceSupabase()
    if (!sb) return null
    const { data } = await sb.from('tt_tenants').select('slug').eq('id', id).single()
    return data?.slug || null
  } catch {
    return null
  }
}

/**
 * Generate a simple order number.
 */
export function generateOrderNumber(tenantSlug: string): string {
  const prefix = tenantSlug.slice(0, 3).toUpperCase()
  const ts = Date.now().toString(36).toUpperCase()
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase()
  return `${prefix}-${ts}-${rand}`
}

/**
 * Generate a unique voucher code.
 */
export function generateVoucherCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let code = ''
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  const ts = Date.now().toString(36).slice(-3).toUpperCase()
  return `${code}-${ts}`
}

/**
 * Generate a unique QR admission code.
 */
export function generateQRCode(orderItemId: string): string {
  const rand = Math.random().toString(36).substring(2, 10).toUpperCase()
  return `TT-${orderItemId.slice(0, 8)}-${rand}`
}
