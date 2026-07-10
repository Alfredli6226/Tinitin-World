import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { serviceSupabase } from '@/lib/supabase'

async function verifyAdmin() {
  const session = await auth()
  if (!session?.user?.email) {
    return null
  }
  return session.user
}

export async function GET() {
  const user = await verifyAdmin()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const sb = serviceSupabase()
    if (!sb) {
      return NextResponse.json({ error: 'Database not configured' }, { status: 500 })
    }

    const { data, error } = await sb
      .from('tt_tenants')
      .select('*')
      .order('name')

    if (error) throw error

    return NextResponse.json({ tenants: data })
  } catch (error) {
    console.error('Error fetching tenants:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const user = await verifyAdmin()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const sb = serviceSupabase()
    if (!sb) {
      return NextResponse.json({ error: 'Database not configured' }, { status: 500 })
    }

    const body = await request.json()
    const { name, slug, domain, logo_url, primary_color, secondary_color } = body

    if (!name || !slug) {
      return NextResponse.json({ error: 'Name and slug are required' }, { status: 400 })
    }

    const { data, error } = await sb
      .from('tt_tenants')
      .insert({
        name,
        slug,
        domain: domain || null,
        logo_url: logo_url || null,
        primary_color: primary_color || '#FF6B00',
        secondary_color: secondary_color || '#333',
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ tenant: data })
  } catch (error) {
    console.error('Error creating tenant:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
