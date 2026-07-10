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
    const status = searchParams.get('status')

    // First get tenant id
    let tenantId: string | null = null
    if (tenantSlug) {
      const { data: tenant } = await sb.from('tt_tenants').select('id').eq('slug', tenantSlug).single()
      if (tenant) tenantId = tenant.id
    }

    let query = sb
      .from('tt_orders')
      .select(`
        *,
        tt_customers!inner(name, email, phone),
        tt_order_items(*),
        tt_payment_txns(*)
      `)
      .order('created_at', { ascending: false })

    if (tenantId) query = query.eq('tenant_id', tenantId)
    if (status) query = query.eq('status', status)

    const { data, error } = await query
    if (error) throw error

    return NextResponse.json({ orders: data })
  } catch (error) {
    console.error('Error fetching orders:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
