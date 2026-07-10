import { NextRequest, NextResponse } from 'next/server'
import { serviceSupabase } from '@/lib/supabase'
import { getTenantId } from '@/lib/api-helpers'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ tenant: string }> }
) {
  try {
    const { tenant: slug } = await params
    const sb = serviceSupabase()
    if (!sb) return NextResponse.json({ error: 'Database not configured' }, { status: 500 })

    const tenantId = await getTenantId(slug)
    if (!tenantId) return NextResponse.json({ error: 'Tenant not found' }, { status: 404 })

    const blockKey = request.nextUrl.searchParams.get('block_key')

    let query = sb
      .from('tt_content_blocks')
      .select('*')
      .eq('tenant_id', tenantId)
      .order('sort_order')

    if (blockKey) {
      query = query.eq('block_key', blockKey)
    }

    const { data, error } = await query
    if (error) throw error

    return NextResponse.json({ blocks: data })
  } catch (error) {
    console.error('Error fetching content:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
