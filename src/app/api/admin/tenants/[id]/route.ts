import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { serviceSupabase } from '@/lib/supabase'

async function verifySuperAdmin() {
  const session = await auth()
  if (!session?.user?.email) return null
  return session.user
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

    // Build update object with only allowed fields
    const updateData: Record<string, any> = {}

    const allowedFields = [
      'name', 'slug', 'domain', 'logo_url', 'favicon_url',
      'primary_color', 'secondary_color', 'feature_flags',
      'contact_phone', 'contact_email', 'contact_address',
      'social_links', 'hours_of_operation', 'active',
    ]

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field]
      }
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: 'No valid fields to update' }, { status: 400 })
    }

    updateData.updated_at = new Date().toISOString()

    const { data, error } = await sb
      .from('tt_tenants')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ tenant: data })
  } catch (error) {
    console.error('Error updating tenant:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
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
      .from('tt_tenants')
      .select('*')
      .eq('id', id)
      .single()

    if (error) throw error

    return NextResponse.json({ tenant: data })
  } catch (error) {
    console.error('Error fetching tenant:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
