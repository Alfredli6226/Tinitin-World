import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { serviceSupabase } from '@/lib/supabase'

async function verifySuperAdmin() {
  const session = await auth()
  if (!session?.user?.email) return null
  return session.user
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await verifySuperAdmin()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const sb = serviceSupabase()
    if (!sb) {
      return NextResponse.json({ error: 'Database not configured' }, { status: 500 })
    }

    const { id } = await params

    const { data, error } = await sb
      .from('tt_config')
      .select('*')
      .eq('tenant_id', id)

    if (error) throw error

    // Convert array of rows to a map { key: value }
    const configMap: Record<string, any> = {}
    for (const row of data) {
      configMap[row.key] = row.value
    }

    return NextResponse.json({ config: configMap })
  } catch (error) {
    console.error('Error fetching tenant config:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await verifySuperAdmin()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const sb = serviceSupabase()
    if (!sb) {
      return NextResponse.json({ error: 'Database not configured' }, { status: 500 })
    }

    const { id } = await params
    const body = await request.json()

    // body should be { config: { key: value, ... } }
    const configData = body.config || body
    const results: Record<string, any> = {}

    for (const [key, value] of Object.entries(configData)) {
      // Upsert: insert or update
      const { data, error } = await sb
        .from('tt_config')
        .upsert(
          { tenant_id: id, key, value, updated_at: new Date().toISOString() },
          { onConflict: 'tenant_id,key', ignoreDuplicates: false }
        )
        .select()
        .single()

      if (error) {
        console.error(`Error saving config key "${key}":`, error)
        results[key] = { error: error.message }
      } else {
        results[key] = { success: true, value: data.value }
      }
    }

    return NextResponse.json({ results })
  } catch (error) {
    console.error('Error updating tenant config:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
