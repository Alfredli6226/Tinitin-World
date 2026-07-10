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

    const customerId = request.nextUrl.searchParams.get('customer_id')

    if (customerId) {
      // Get customer's membership
      const { data, error } = await sb
        .from('tt_memberships')
        .select(`
          *,
          tt_packages!inner(name, description, price, duration_days, max_visits)
        `)
        .eq('tenant_id', tenantId)
        .eq('customer_id', customerId)
        .order('created_at', { ascending: false })

      if (error) throw error
      return NextResponse.json({ memberships: data })
    }

    // List membership packages
    const { data: packages, error } = await sb
      .from('tt_packages')
      .select('*')
      .eq('tenant_id', tenantId)
      .eq('active', true)
      .in('package_type', ['membership', 'all', null])
      .order('price')

    if (error) throw error

    return NextResponse.json({ packages })
  } catch (error) {
    console.error('Error fetching memberships:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ tenant: string }> }
) {
  try {
    const { tenant: slug } = await params
    const sb = serviceSupabase()
    if (!sb) return NextResponse.json({ error: 'Database not configured' }, { status: 500 })

    const tenantId = await getTenantId(slug)
    if (!tenantId) return NextResponse.json({ error: 'Tenant not found' }, { status: 404 })

    const body = await request.json()
    const { customer_id, package_id } = body

    if (!customer_id || !package_id) {
      return NextResponse.json({ error: 'customer_id and package_id are required' }, { status: 400 })
    }

    // Get package details
    const { data: pkg } = await sb.from('tt_packages').select('*').eq('id', package_id).single()
    if (!pkg) return NextResponse.json({ error: 'Package not found' }, { status: 404 })

    const startDate = new Date().toISOString()
    const endDate = pkg.duration_days
      ? new Date(Date.now() + pkg.duration_days * 86400000).toISOString()
      : null

    const { data, error } = await sb.from('tt_memberships').insert({
      tenant_id: tenantId,
      customer_id,
      package_id,
      start_date: startDate,
      end_date: endDate,
      status: 'active',
    }).select().single()

    if (error) throw error

    return NextResponse.json({ membership: data })
  } catch (error) {
    console.error('Error creating membership:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
