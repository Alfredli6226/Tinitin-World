import { NextRequest, NextResponse } from 'next/server'
import { serviceSupabase } from '@/lib/supabase'
import { getTenantId, generateOrderNumber, generateQRCode } from '@/lib/api-helpers'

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
    const { class_id, customer_id, guest_name, guest_age } = body

    if (!class_id || !customer_id) {
      return NextResponse.json({ error: 'class_id and customer_id are required' }, { status: 400 })
    }

    // Get class info
    const { data: classInfo, error: classError } = await sb
      .from('tt_classes')
      .select('*')
      .eq('id', class_id)
      .single()

    if (classError || !classInfo) {
      return NextResponse.json({ error: 'Class not found' }, { status: 404 })
    }

    if (classInfo.enrolled >= classInfo.capacity) {
      return NextResponse.json({ error: 'Class is full' }, { status: 400 })
    }

    // Check if already enrolled
    const { data: existingOrder } = await sb
      .from('tt_orders')
      .select('id')
      .eq('customer_id', customer_id)
      .eq('tenant_id', tenantId)
      .eq('order_type', 'class')
      .single()

    // Create order
    const orderNumber = generateOrderNumber(slug)
    const { data: order, error: orderError } = await sb.from('tt_orders').insert({
      tenant_id: tenantId,
      customer_id,
      order_type: 'class',
      order_number: orderNumber,
      status: 'confirmed',
      total_amount: classInfo.price || 0,
    }).select().single()

    if (orderError) throw orderError

    // Create order item
    const { data: orderItem } = await sb.from('tt_order_items').insert({
      order_id: order.id,
      class_id: class_id,
      quantity: 1,
      unit_price: classInfo.price || 0,
      subtotal: classInfo.price || 0,
      guest_name: guest_name || null,
      guest_age: guest_age || null,
    }).select().single()

    // Create QR admission
    if (orderItem) {
      const qrCode = generateQRCode(orderItem.id)
      await sb.from('tt_qr_admissions').insert({
        order_item_id: orderItem.id,
        code: qrCode,
        guest_name: guest_name || null,
        status: 'active',
      })
    }

    // Increment enrolled count
    await sb.from('tt_classes').update({
      enrolled: (classInfo.enrolled || 0) + 1,
    }).eq('id', class_id)

    // Create payment transaction
    await sb.from('tt_payment_txns').insert({
      order_id: order.id,
      amount: classInfo.price || 0,
      status: 'completed',
      payment_method: 'simulated',
      txn_reference: `ENR-${Date.now()}`,
    })

    return NextResponse.json({ order, class: classInfo })
  } catch (error) {
    console.error('Error enrolling:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
