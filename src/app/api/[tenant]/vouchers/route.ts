import { NextRequest, NextResponse } from 'next/server'
import { serviceSupabase } from '@/lib/supabase'
import { getTenantId, generateVoucherCode } from '@/lib/api-helpers'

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

    const code = request.nextUrl.searchParams.get('code')
    const customerId = request.nextUrl.searchParams.get('customer_id')

    if (code) {
      // Validate/check voucher
      const { data, error } = await sb
        .from('tt_vouchers')
        .select('*')
        .eq('tenant_id', tenantId)
        .eq('code', code.toUpperCase())
        .eq('used', false)
        .single()

      if (error || !data) {
        return NextResponse.json({ error: 'Invalid or already used voucher' }, { status: 404 })
      }

      return NextResponse.json({ voucher: data })
    }

    // List vouchers for customer
    let query = sb
      .from('tt_vouchers')
      .select('*')
      .eq('tenant_id', tenantId)
      .order('created_at', { ascending: false })

    if (customerId) {
      query = query.eq('purchaser_customer_id', customerId)
    }

    const { data, error } = await query
    if (error) throw error

    return NextResponse.json({ vouchers: data })
  } catch (error) {
    console.error('Error fetching vouchers:', error)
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
    const { purchaser_customer_id, recipient_name, message, value, purchaser_name } = body

    if (!recipient_name || !value) {
      return NextResponse.json({ error: 'recipient_name and value are required' }, { status: 400 })
    }

    const code = generateVoucherCode()

    const { data, error } = await sb.from('tt_vouchers').insert({
      tenant_id: tenantId,
      code,
      purchaser_customer_id: purchaser_customer_id || null,
      purchaser_name: purchaser_name || null,
      recipient_name,
      message: message || '',
      value,
      used: false,
    }).select().single()

    if (error) throw error

    return NextResponse.json({ voucher: data })
  } catch (error) {
    console.error('Error creating voucher:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(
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
    const { code, used } = body

    if (!code) {
      return NextResponse.json({ error: 'code is required' }, { status: 400 })
    }

    const { data, error } = await sb
      .from('tt_vouchers')
      .update({ used: used !== undefined ? used : true })
      .eq('tenant_id', tenantId)
      .eq('code', code.toUpperCase())
      .eq('used', false)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: 'Voucher not found or already used' }, { status: 404 })
    }

    return NextResponse.json({ voucher: data })
  } catch (error) {
    console.error('Error updating voucher:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
