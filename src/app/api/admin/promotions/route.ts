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

    let query = sb.from('tt_promotions').select('*').order('valid_from', { ascending: false })
    if (tenantSlug) {
      const { data: tenant } = await sb.from('tt_tenants').select('id').eq('slug', tenantSlug).single()
      if (tenant) query = query.eq('tenant_id', tenant.id)
    }

    const { data, error } = await query
    if (error) throw error
    return NextResponse.json({ promotions: data })
  } catch (error) {
    console.error('Error fetching promotions:', error)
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

    const { code, description, discount_type, discount_value, valid_from, valid_until, usage_limit } = body
    if (!code) return NextResponse.json({ error: 'Code is required' }, { status: 400 })

    const { data, error } = await sb.from('tt_promotions').insert({
      tenant_id: tenant.id,
      code: code.toUpperCase(),
      description: description || '',
      discount_type: discount_type || 'percentage',
      discount_value: discount_value ?? 0,
      valid_from: valid_from || null,
      valid_until: valid_until || null,
      usage_limit: usage_limit ?? null,
    }).select().single()

    if (error) throw error
    return NextResponse.json({ promotion: data })
  } catch (error) {
    console.error('Error creating promotion:', error)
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

    const { data, error } = await sb.from('tt_promotions').update(fields).eq('id', id).select().single()
    if (error) throw error
    return NextResponse.json({ promotion: data })
  } catch (error) {
    console.error('Error updating promotion:', error)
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

    const { error } = await sb.from('tt_promotions').delete().eq('id', id)
    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting promotion:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
