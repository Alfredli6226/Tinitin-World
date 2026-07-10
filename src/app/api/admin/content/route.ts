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

    let query = sb.from('tt_content_blocks').select('*').order('sort_order')
    if (tenantSlug) {
      const { data: tenant } = await sb.from('tt_tenants').select('id, slug').eq('slug', tenantSlug).single()
      if (tenant) query = query.eq('tenant_id', tenant.id)
    }

    const { data, error } = await query
    if (error) throw error
    return NextResponse.json({ blocks: data })
  } catch (error) {
    console.error('Error fetching content blocks:', error)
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
    const { tenant_slug, block_key, title, content, content_type, image_url, sort_order } = body

    if (!tenant_slug || !block_key) {
      return NextResponse.json({ error: 'tenant_slug and block_key are required' }, { status: 400 })
    }

    const { data: tenant } = await sb.from('tt_tenants').select('id').eq('slug', tenant_slug).single()
    if (!tenant) return NextResponse.json({ error: 'Tenant not found' }, { status: 404 })

    const { data, error } = await sb.from('tt_content_blocks').upsert({
      tenant_id: tenant.id,
      block_key,
      title: title || '',
      content: content || '',
      content_type: content_type || 'html',
      image_url: image_url || null,
      sort_order: sort_order ?? 0,
    }, {
      onConflict: 'tenant_id,block_key',
    }).select().single()

    if (error) throw error
    return NextResponse.json({ block: data })
  } catch (error) {
    console.error('Error saving content block:', error)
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

    const { data, error } = await sb.from('tt_content_blocks').update(fields).eq('id', id).select().single()
    if (error) throw error
    return NextResponse.json({ block: data })
  } catch (error) {
    console.error('Error updating content block:', error)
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

    const { error } = await sb.from('tt_content_blocks').delete().eq('id', id)
    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting content block:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
