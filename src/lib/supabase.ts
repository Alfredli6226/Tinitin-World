import { createClient as createDirectClient, type SupabaseClient } from '@supabase/supabase-js'

// Lazy Supabase client - only initializes when env vars are present
let supabaseClient: SupabaseClient | null = null
let serviceClient: SupabaseClient | null = null

export function getSupabase() {
  if (supabaseClient) return supabaseClient

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (supabaseUrl && supabaseAnonKey) {
    supabaseClient = createDirectClient(supabaseUrl, supabaseAnonKey)
  }

  return supabaseClient
}

export { getSupabase as supabase }

/**
 * Get a service-role Supabase client for admin operations.
 * Only available server-side (service role key is private).
 */
export function getServiceSupabase() {
  if (serviceClient) return serviceClient

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (supabaseUrl && serviceRoleKey) {
    serviceClient = createDirectClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })
  }

  return serviceClient
}

export { getServiceSupabase as serviceSupabase }
