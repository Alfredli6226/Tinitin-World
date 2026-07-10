import { NextRequest, NextResponse } from 'next/server'
import { verifyAdmin } from '@/lib/admin-auth'
import { serviceSupabase } from '@/lib/supabase'

async function getTenantId(sb: any, tenantSlug: string): Promise<string | null> {
  const { data } = await sb.from('tt_tenants').select('id').eq('slug', tenantSlug).single()
  return data?.id || null
}

export async function GET(request: NextRequest) {
  const auth = await verifyAdmin()
  if (auth instanceof NextResponse) return auth

  try {
    const sb = serviceSupabase()
    if (!sb) return NextResponse.json({ error: 'Database not configured' }, { status: 500 })

    const { searchParams } = new URL(request.url)
    const tenantSlug = searchParams.get('tenant')

    if (!tenantSlug) {
      return NextResponse.json({ error: 'tenant query param required' }, { status: 400 })
    }

    const tenantId = await getTenantId(sb, tenantSlug)
    if (!tenantId) return NextResponse.json({ error: 'Tenant not found' }, { status: 404 })

    const { data, error } = await sb
      .from('tt_merch_items')
      .select('*')
      .eq('tenant_id', tenantId)
      .order('sort_order', { ascending: true })

    if (error) throw error

    return NextResponse.json({ items: data })
  } catch (error) {
    console.error('Error fetching merch items:', error)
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
    const { tenant_slug, name, description, price, category, image_url, stock, active, sort_order } = body

    if (!tenant_slug || !name) {
      return NextResponse.json({ error: 'tenant_slug and name are required' }, { status: 400 })
    }

    const tenantId = await getTenantId(sb, tenant_slug)
    if (!tenantId) return NextResponse.json({ error: 'Tenant not found' }, { status: 404 })

    const { data, error } = await sb.from('tt_merch_items').insert({
      tenant_id: tenantId,
      name,
      description: description || null,
      price: Number(price) || 0,
      category: category || 'general',
      image_url: image_url || null,
      stock: stock !== undefined ? Number(stock) : 0,
      active: active !== undefined ? active : true,
      sort_order: sort_order || 0,
    }).select().single()

    if (error) throw error

    return NextResponse.json({ item: data })
  } catch (error) {
    console.error('Error creating merch item:', error)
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
    const { id, name, description, price, category, image_url, stock, active, sort_order } = body

    if (!id) {
      return NextResponse.json({ error: 'id is required' }, { status: 400 })
    }

    const updateData: Record<string, any> = {}
    if (name !== undefined) updateData.name = name
    if (description !== undefined) updateData.description = description
    if (price !== undefined) updateData.price = Number(price)
    if (category !== undefined) updateData.category = category
    if (image_url !== undefined) updateData.image_url = image_url
    if (stock !== undefined) updateData.stock = Number(stock)
    if (active !== undefined) updateData.active = active
    if (sort_order !== undefined) updateData.sort_order = sort_order

    const { data, error } = await sb.from('tt_merch_items').update(updateData).eq('id', id).select().single()

    if (error) throw error

    return NextResponse.json({ item: data })
  } catch (error) {
    console.error('Error updating merch item:', error)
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

    if (!id) {
      return NextResponse.json({ error: 'id query param required' }, { status: 400 })
    }

    const { error } = await sb.from('tt_merch_items').delete().eq('id', id)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting merch item:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
