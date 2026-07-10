import { NextRequest, NextResponse } from 'next/server'
import { serviceSupabase } from '@/lib/supabase'
import { getTenantId } from '@/lib/api-helpers'
import { compare } from 'bcryptjs'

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
    const { email, password } = body

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 })
    }

    // Find customer by email (any tenant - customers are global)
    const { data: customer, error } = await sb
      .from('tt_customers')
      .select('*')
      .eq('email', email.toLowerCase().trim())
      .single()

    if (error || !customer) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
    }

    // Check password
    if (!customer.password_hash) {
      return NextResponse.json({ error: 'Account has no password set. Please sign up.' }, { status: 401 })
    }

    const isValid = await compare(password, customer.password_hash)
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
    }

    return NextResponse.json({
      customer: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone || '',
      },
    })
  } catch (error) {
    console.error('Error logging in:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
