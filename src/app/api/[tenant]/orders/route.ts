import { NextRequest, NextResponse } from 'next/server'
import { serviceSupabase } from '@/lib/supabase'
import { getTenantId, generateOrderNumber, generateQRCode } from '@/lib/api-helpers'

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

    let query = sb
      .from('tt_orders')
      .select(`
        *,
        tt_order_items(*),
        tt_payment_txns(*)
      `)
      .eq('tenant_id', tenantId)
      .order('created_at', { ascending: false })

    if (customerId) {
      query = query.eq('customer_id', customerId)
    }

    const { data, error } = await query
    if (error) throw error

    return NextResponse.json({ orders: data })
  } catch (error) {
    console.error('Error fetching orders:', error)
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
    const { order_type, customer, items, total_amount, payment_method, notes } = body

    if (!order_type || !items || !items.length) {
      return NextResponse.json({ error: 'order_type and items are required' }, { status: 400 })
    }

    // Find or create customer
    let customerId = customer?.id || null
    if (!customerId && customer?.email) {
      const { data: existing } = await sb
        .from('tt_customers')
        .select('id')
        .eq('email', customer.email.toLowerCase().trim())
        .single()

      if (existing) {
        customerId = existing.id
        if (customer.name || customer.phone) {
          await sb.from('tt_customers').update({
            name: customer.name || undefined,
            phone: customer.phone || undefined,
          }).eq('id', customerId)
        }
      } else if (customer.name) {
        const { data: newCustomer } = await sb.from('tt_customers').insert({
          name: customer.name,
          email: customer.email.toLowerCase().trim(),
          phone: customer.phone || null,
        }).select().single()
        if (newCustomer) customerId = newCustomer.id
      }
    }

    if (!customerId) {
      return NextResponse.json({ error: 'Customer email is required' }, { status: 400 })
    }

    const orderNumber = generateOrderNumber(slug)
    const now = new Date().toISOString()

    // Build order metadata for F&B / merch
    const orderMetadata: Record<string, any> = {}
    if (order_type === 'food_beverage') {
      orderMetadata.order_mode = body.order_mode || 'dine_in' // dine_in or takeaway
      orderMetadata.table_number = body.table_number || null
    }

    // Create order
    const { data: order, error: orderError } = await sb.from('tt_orders').insert({
      tenant_id: tenantId,
      customer_id: customerId,
      order_type,
      order_number: orderNumber,
      status: 'pending',
      total_amount: total_amount || 0,
      notes: notes || null,
      metadata: orderMetadata,
      created_at: now,
    }).select().single()

    if (orderError) throw orderError

    // Create order items
    const orderItems: any[] = []
    for (const item of items) {
      const insertData: Record<string, any> = {
        order_id: order.id,
        item_type: item.item_type || (order_type === 'food_beverage' ? (item.category || 'food') : 'addon'),
        item_name: item.name || item.item_name || null,
        quantity: item.quantity || 1,
        unit_price: item.unit_price || 0,
        total_price: (item.quantity || 1) * (item.unit_price || 0),
        ticket_type_id: item.ticket_type_id || null,
        package_id: item.package_id || null,
        class_id: item.class_id || null,
        guest_name: item.guest_name || null,
        guest_age: item.guest_age || null,
        menu_item_id: item.menu_item_id || null,
        merch_item_id: item.merch_item_id || null,
        metadata: item.metadata || null,
      }

      const { data: orderItem, error: itemError } = await sb.from('tt_order_items').insert(insertData).select().single()

      if (itemError) throw itemError
      orderItems.push(orderItem)

      // Create QR code for ticket items
      if (order_type === 'ticket' || order_type === 'school_trip') {
        for (let i = 0; i < (item.quantity || 1); i++) {
          const qrCode = generateQRCode(orderItem.id)
          await sb.from('tt_qr_admissions').insert({
            tenant_id: tenantId,
            order_id: order.id,
            order_item_id: orderItem.id,
            qr_code: qrCode,
            visitor_name: item.guest_name || null,
            status: 'active',
          })
        }
      }

      // Stock decrement for merch items - could be added as a DB trigger later
    }

    // Create payment transaction (simulated)
    await sb.from('tt_payment_txns').insert({
      tenant_id: tenantId,
      order_id: order.id,
      amount: total_amount || 0,
      status: 'completed',
      payment_method: payment_method || 'simulated',
      gateway_txn_id: `SIM-${Date.now()}`,
    })

    // Update order status to confirmed
    await sb.from('tt_orders').update({ status: 'confirmed' }).eq('id', order.id)

    // Get full order with items
    const { data: fullOrder } = await sb
      .from('tt_orders')
      .select(`
        *,
        tt_order_items(*),
        tt_payment_txns(*),
        tt_customers!inner(name, email, phone)
      `)
      .eq('id', order.id)
      .single()

    return NextResponse.json({ order: fullOrder })
  } catch (error) {
    console.error('Error creating order:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
