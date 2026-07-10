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

export async function GET(request: NextRequest) {
  const user = await verifyAdmin()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const sb = serviceSupabase()
    if (!sb) {
      return NextResponse.json({ error: 'Database not configured' }, { status: 500 })
    }

    const { searchParams } = new URL(request.url)
    const tenantSlug = searchParams.get('tenant')

    let query = sb
      .from('tt_content_blocks')
      .select('*')
      .order('sort_order')

    if (tenantSlug) {
      query = query.eq('tenant_slug', tenantSlug)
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
    const { tenant_id, block_key, title, content, content_type, image_url } = body

    if (!tenant_id || !block_key) {
      return NextResponse.json({ error: 'tenant_id and block_key are required' }, { status: 400 })
    }

    const { data, error } = await sb
      .from('tt_content_blocks')
      .upsert({
        tenant_id,
        block_key,
        title: title || '',
        content: content || '',
        content_type: content_type || 'html',
        image_url: image_url || null,
      }, {
        onConflict: 'tenant_id,block_key',
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ block: data })
  } catch (error) {
    console.error('Error saving content block:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
