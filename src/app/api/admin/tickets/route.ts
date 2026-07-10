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

    let query = sb.from('tt_ticket_types').select('*').order('name')
    if (tenantSlug) {
      const { data: tenant } = await sb.from('tt_tenants').select('id').eq('slug', tenantSlug).single()
      if (tenant) query = query.eq('tenant_id', tenant.id)
    }

    const { data, error } = await query
    if (error) throw error

    return NextResponse.json({ tickets: data })
  } catch (error) {
    console.error('Error fetching tickets:', error)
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

    if (!tenantSlug) {
      return NextResponse.json({ error: 'tenant_slug is required' }, { status: 400 })
    }

    const { data: tenant } = await sb.from('tt_tenants').select('id').eq('slug', tenantSlug).single()
    if (!tenant) return NextResponse.json({ error: 'Tenant not found' }, { status: 404 })

    const { name, slug, description, min_age, max_age, base_price, peak_price, category, active } = body
    if (!name) return NextResponse.json({ error: 'Name is required' }, { status: 400 })

    const { data, error } = await sb.from('tt_ticket_types').insert({
      tenant_id: tenant.id,
      name,
      slug: slug || name.toLowerCase().replace(/\s+/g, '-'),
      description: description || '',
      min_age: min_age ?? null,
      max_age: max_age ?? null,
      base_price: base_price ?? 0,
      peak_price: peak_price ?? null,
      category: category || 'general',
      active: active !== undefined ? active : true,
    }).select().single()

    if (error) throw error
    return NextResponse.json({ ticket: data })
  } catch (error) {
    console.error('Error creating ticket:', error)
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

    const { data, error } = await sb.from('tt_ticket_types').update(fields).eq('id', id).select().single()
    if (error) throw error
    return NextResponse.json({ ticket: data })
  } catch (error) {
    console.error('Error updating ticket:', error)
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

    const { error } = await sb.from('tt_ticket_types').delete().eq('id', id)
    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting ticket:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
