import { NextRequest, NextResponse } from 'next/server'
import { verifyAdmin } from '@/lib/admin-auth'
import { serviceSupabase } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  const auth = await verifyAdmin()
  if (auth instanceof NextResponse) return auth

  try {
    const sb = serviceSupabase()
    if (!sb) return NextResponse.json({ error: 'Database not configured' }, { status: 500 })

    const { searchParams } = new URL(request.url)
    const tenantSlug = searchParams.get('tenant')

    let query = sb.from('tt_packages').select('*').order('name')
    if (tenantSlug) {
      const { data: tenant } = await sb.from('tt_tenants').select('id').eq('slug', tenantSlug).single()
      if (tenant) query = query.eq('tenant_id', tenant.id)
    }

    const { data, error } = await query
    if (error) throw error
    return NextResponse.json({ packages: data })
  } catch (error) {
    console.error('Error fetching packages:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const auth = await verifyAdmin()
  if (auth instanceof NextResponse) return auth

  try {
    const sb = serviceSupabase()
    if (!sb) return NextResponse.json({ error: 'Database not configured' }, { status: 500 })

    const body = await request.json()
    const tenantSlug = body.tenant_slug || request.nextUrl.searchParams.get('tenant')
    if (!tenantSlug) return NextResponse.json({ error: 'tenant_slug is required' }, { status: 400 })

    const { data: tenant } = await sb.from('tt_tenants').select('id').eq('slug', tenantSlug).single()
    if (!tenant) return NextResponse.json({ error: 'Tenant not found' }, { status: 404 })

    const { name, slug, description, price, duration_days, max_visits, includes_guardian, active } = body
    if (!name) return NextResponse.json({ error: 'Name is required' }, { status: 400 })

    const { data, error } = await sb.from('tt_packages').insert({
      tenant_id: tenant.id,
      name,
      slug: slug || name.toLowerCase().replace(/\s+/g, '-'),
      description: description || '',
      price: price ?? 0,
      duration_days: duration_days ?? null,
      max_visits: max_visits ?? null,
      includes_guardian: includes_guardian ?? true,
      active: active !== undefined ? active : true,
    }).select().single()

    if (error) throw error
    return NextResponse.json({ package: data })
  } catch (error) {
    console.error('Error creating package:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  const auth = await verifyAdmin()
  if (auth instanceof NextResponse) return auth

  try {
    const sb = serviceSupabase()
    if (!sb) return NextResponse.json({ error: 'Database not configured' }, { status: 500 })

    const body = await request.json()
    const { id, ...fields } = body
    if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 })

    const { data, error } = await sb.from('tt_packages').update(fields).eq('id', id).select().single()
    if (error) throw error
    return NextResponse.json({ package: data })
  } catch (error) {
    console.error('Error updating package:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await verifyAdmin()
  if (auth instanceof NextResponse) return auth

  try {
    const sb = serviceSupabase()
    if (!sb) return NextResponse.json({ error: 'Database not configured' }, { status: 500 })

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 })

    const { error } = await sb.from('tt_packages').delete().eq('id', id)
    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting package:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
