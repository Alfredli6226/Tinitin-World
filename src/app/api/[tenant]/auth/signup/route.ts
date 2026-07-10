import { NextRequest, NextResponse } from 'next/server'
import { serviceSupabase } from '@/lib/supabase'
import { hash } from 'bcryptjs'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ tenant: string }> }
) {
  try {
    const sb = serviceSupabase()
    if (!sb) return NextResponse.json({ error: 'Database not configured' }, { status: 500 })

    const body = await request.json()
    const { name, email, phone, password } = body

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Name, email, and password are required' }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 })
    }

    // Check if customer already exists
    const { data: existing } = await sb
      .from('tt_customers')
      .select('id')
      .eq('email', email.toLowerCase().trim())
      .single()

    if (existing) {
      return NextResponse.json({ error: 'An account with this email already exists' }, { status: 409 })
    }

    const passwordHash = await hash(password, 12)

    const { data: customer, error } = await sb.from('tt_customers').insert({
      name,
      email: email.toLowerCase().trim(),
      phone: phone || null,
      password_hash: passwordHash,
    }).select().single()

    if (error) throw error

    return NextResponse.json({
      customer: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone || '',
      },
    })
  } catch (error) {
    console.error('Error signing up:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
