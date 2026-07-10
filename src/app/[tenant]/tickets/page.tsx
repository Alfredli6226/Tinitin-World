'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import { useCustomerAuth } from '@/lib/customer-auth-context'
import { useTenant } from '@/lib/tenant-context'
import ComingSoon from '@/components/tenant/ComingSoon'
import TicketSelector from '@/components/tenant/TicketSelector'
import VisitorForm from '@/components/tenant/VisitorForm'
import OrderSummary from '@/components/tenant/OrderSummary'
import PaymentSimulate from '@/components/tenant/PaymentSimulate'

type TicketType = {
  id: string
  name: string
  slug: string
  description: string | null
  base_price: number
  peak_price: number | null
  min_age: number | null
  max_age: number | null
  category: string | null
  active: boolean
}

type Step = 'browse' | 'visitor' | 'review' | 'payment' | 'confirmation'

const primaryColor = '#FF6B00'

function sBtn(): React.CSSProperties {
  return {
    padding: '12px 24px', background: '#f5f5f5', border: '1px solid #ddd',
    borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '14px', color: '#555',
  }
}

function pBtn(color: string): React.CSSProperties {
  return {
    padding: '12px 32px', background: color, color: 'white',
    border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', fontSize: '15px',
  }
}

export default function TicketsPage() {
  const { isFeatureEnabled } = useTenant()

  if (!isFeatureEnabled('tickets')) {
    return <ComingSoon featureName="Tickets" primaryColor="#FF6B00" icon="🎟️" />
  }

  return <TicketsPageInner />
}

function TicketsPageInner() {
  const params = useParams()
  const slug = params.tenant as string
  const { user } = useCustomerAuth()

  const [tickets, setTickets] = useState<TicketType[]>([])
  const [loading, setLoading] = useState(true)
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const [step, setStep] = useState<Step>('browse')
  const [visitor, setVisitor] = useState({ name: '', phone: '', email: '' })
  const [processing, setProcessing] = useState(false)
  const [orderResult, setOrderResult] = useState<any>(null)
  const [error, setError] = useState('')
  const { primaryColor } = useTenant()

  useEffect(() => {
    async function loadTickets() {
      try {
        const res = await fetch(`/api/${slug}/tickets`)
        const data = await res.json()
        if (res.ok && data.tickets) {
          const ticketsData = data.tickets as TicketType[]
          setTickets(ticketsData)
          const initial: Record<string, number> = {}
          ticketsData.forEach((t: TicketType) => { initial[t.id] = 0 })
          setQuantities(initial)
        }
      } catch {}
      setLoading(false)
    }
    loadTickets()
  }, [slug])

  useEffect(() => {
    if (user) {
      setVisitor(prev => ({
        ...prev,
        name: prev.name || user.name,
        email: prev.email || user.email,
        phone: prev.phone || user.phone,
      }))
    }
  }, [user])

  const totalQuantity = Object.values(quantities).reduce((a, b) => a + b, 0)

  const selectedItems = tickets
    .filter(t => (quantities[t.id] || 0) > 0)
    .map(t => ({
      id: t.id,
      name: t.name,
      quantity: quantities[t.id],
      unitPrice: t.base_price,
      subtotal: quantities[t.id] * t.base_price,
    }))

  const totalAmount = selectedItems.reduce((a, i) => a + i.subtotal, 0)

  const handleQuantityChange = useCallback((ticketId: string, qty: number) => {
    setQuantities(prev => ({ ...prev, [ticketId]: qty }))
  }, [])

  const handleProceedToVisitor = () => {
    if (totalQuantity === 0) {
      setError('Please select at least one ticket')
      return
    }
    setError('')
    setStep('visitor')
  }

  const handleProceedToReview = () => {
    if (!visitor.name || !visitor.phone || !visitor.email) {
      setError('Please fill in all visitor information fields')
      return
    }
    setError('')
    setStep('review')
  }

  const handlePaymentSuccess = async () => {
    setProcessing(true)
    try {
      const res = await fetch(`/api/${slug}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_type: 'ticket',
          customer: {
            id: user?.id || null,
            name: visitor.name,
            email: visitor.email,
            phone: visitor.phone,
          },
          items: selectedItems.map(item => ({
            ticket_type_id: item.id,
            quantity: item.quantity,
            unit_price: item.unitPrice,
          })),
          total_amount: totalAmount,
          payment_method: 'simulated',
        }),
      })
      const data = await res.json()
      if (res.ok) {
        setOrderResult(data.order)
        setStep('confirmation')
      } else {
        setError(data.error || 'Payment failed')
        setStep('payment')
      }
    } catch {
      setError('Payment failed. Please try again.')
      setStep('payment')
    }
    setProcessing(false)
  }

  const resetBooking = () => {
    setStep('browse')
    setQuantities(Object.fromEntries(tickets.map(t => [t.id, 0])))
    setVisitor({ name: '', phone: '', email: '' })
    setOrderResult(null)
    setError('')
  }

  if (loading) {
    return (
      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '60px 20px', textAlign: 'center', color: '#888' }}>
        Loading tickets...
      </div>
    )
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '40px 20px' }}>
      {/* Step progress */}
      <StepProgress steps={['browse', 'visitor', 'review', 'payment', 'confirmation'] as Step[]} currentStep={step} primaryColor={primaryColor} />

      <h1 style={{ fontSize: 'clamp(1.5rem, 4vw, 2rem)', fontWeight: 800, marginBottom: '10px', color: '#222' }}>
        🎟️ Tickets & Pricing
      </h1>
      <p style={{ color: '#666', marginBottom: '30px' }}>
        Choose your tickets below and proceed to booking.
      </p>

      {error && (
        <div style={{
          padding: '12px 16px', borderRadius: '8px', marginBottom: '20px',
          background: '#fff0f0', color: '#d32f2f', fontSize: '13px',
          border: '1px solid #ffcdd2',
        }}>
          {error}
        </div>
      )}

      {step === 'browse' && (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '25px' }}>
            {tickets.map(ticket => (
              <TicketSelector
                key={ticket.id}
                ticket={ticket}
                quantity={quantities[ticket.id] || 0}
                onChange={(qty) => handleQuantityChange(ticket.id, qty)}
                primaryColor={primaryColor}
              />
            ))}
          </div>

          <div style={{
            background: '#f9f9f9', borderRadius: '12px', padding: '20px',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            flexWrap: 'wrap', gap: '15px',
          }}>
            <div>
              <span style={{ fontSize: '14px', color: '#666' }}>Selected: </span>
              <span style={{ fontWeight: 700, color: '#222' }}>{totalQuantity} ticket{totalQuantity !== 1 ? 's' : ''}</span>
              <span style={{ marginLeft: '20px', fontSize: '20px', fontWeight: 800, color: primaryColor }}>
                RM {totalAmount.toFixed(2)}
              </span>
            </div>
            <button onClick={handleProceedToVisitor} disabled={totalQuantity === 0} style={{
              padding: '12px 32px', background: totalQuantity === 0 ? '#ccc' : primaryColor,
              color: 'white', border: 'none', borderRadius: '8px', fontWeight: 700,
              fontSize: '15px', cursor: totalQuantity === 0 ? 'not-allowed' : 'pointer',
            }}>
              Continue →
            </button>
          </div>
        </>
      )}

      {step === 'visitor' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <VisitorForm visitor={visitor} onChange={setVisitor} />
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <button onClick={() => setStep('browse')} style={sBtn()}>Back</button>
            <button onClick={handleProceedToReview} style={pBtn(primaryColor)}>
              Review Order →
            </button>
          </div>
        </div>
      )}

      {step === 'review' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <OrderSummary items={selectedItems} total={totalAmount} primaryColor={primaryColor} />
          <div style={cardStyle}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '10px', color: '#222' }}>👤 Visitor Details</h3>
            <p style={{ fontSize: '14px', color: '#555' }}>Name: {visitor.name}</p>
            <p style={{ fontSize: '14px', color: '#555' }}>Email: {visitor.email}</p>
            <p style={{ fontSize: '14px', color: '#555' }}>Phone: {visitor.phone}</p>
          </div>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <button onClick={() => setStep('visitor')} style={sBtn()}>Back</button>
            <button onClick={() => setStep('payment')} style={pBtn(primaryColor)}>
              Proceed to Payment →
            </button>
          </div>
        </div>
      )}

      {step === 'payment' && (
        <PaymentSimulate
          total={totalAmount}
          primaryColor={primaryColor}
          onSuccess={handlePaymentSuccess}
          onCancel={() => setStep('review')}
          processing={processing}
        />
      )}

      {step === 'confirmation' && orderResult && (
        <Confirmation order={orderResult} primaryColor={primaryColor} onReset={resetBooking} />
      )}
    </div>
  )
}

function StepProgress({ steps, currentStep, primaryColor }: { steps: Step[]; currentStep: Step; primaryColor: string }) {
  const stepOrder = ['browse', 'visitor', 'review', 'payment', 'confirmation']
  const currentIdx = stepOrder.indexOf(currentStep)

  return (
    <div style={{ display: 'flex', gap: '8px', marginBottom: '30px', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap' }}>
      {steps.map((s, i) => (
        <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: '32px', height: '32px', borderRadius: '50%',
            background: currentStep === s ? primaryColor : currentIdx > i ? '#2ecc71' : '#eee',
            color: currentStep === s ? 'white' : currentIdx > i ? 'white' : '#999',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '13px', fontWeight: 700,
          }}>
            {currentIdx > i ? '✓' : i + 1}
          </div>
          <span style={{ fontSize: '12px', fontWeight: 600, color: currentStep === s ? '#222' : '#999', textTransform: 'capitalize' }}>
            {s}
          </span>
          {i < steps.length - 1 && <span style={{ color: '#ddd', fontSize: '12px' }}>→</span>}
        </div>
      ))}
    </div>
  )
}

function Confirmation({ order, primaryColor, onReset }: { order: any; primaryColor: string; onReset: () => void }) {
  return (
    <div style={{ textAlign: 'center', padding: '20px 0' }}>
      <div style={{ fontSize: '64px', marginBottom: '20px' }}>🎉</div>
      <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#222', marginBottom: '10px' }}>
        Booking Confirmed!
      </h2>
      <p style={{ color: '#666', marginBottom: '25px' }}>
        Your tickets have been booked successfully.
      </p>
      <div style={{
        background: 'white', borderRadius: '12px', padding: '25px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.06)', textAlign: 'left',
        maxWidth: '450px', margin: '0 auto 30px',
      }}>
        <div style={{ marginBottom: '15px' }}>
          <span style={{ fontSize: '12px', color: '#999' }}>Order Number</span>
          <div style={{ fontSize: '16px', fontWeight: 700, color: '#222', fontFamily: 'monospace' }}>
            {order.order_number}
          </div>
        </div>
        {(order.tt_order_items || []).map((item: any, i: number) => (
          <div key={i} style={{ padding: '8px 0', borderTop: '1px solid #f0f0f0' }}>
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#333' }}>
              {item.guest_name || 'Ticket'} × {item.quantity}
            </div>
            <div style={{ fontSize: '13px', color: '#888' }}>
              RM {(item.subtotal || 0).toFixed(2)}
            </div>
          </div>
        ))}
        <div style={{ borderTop: '2px solid #eee', paddingTop: '12px', marginTop: '5px', display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontWeight: 700, color: '#222' }}>Total Paid</span>
          <span style={{ fontWeight: 800, color: primaryColor, fontSize: '18px' }}>
            RM {(order.total_amount || 0).toFixed(2)}
          </span>
        </div>
      </div>
      <button onClick={onReset} style={{
        padding: '12px 32px', background: primaryColor, color: 'white',
        border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', fontSize: '15px',
      }}>
        Book More Tickets
      </button>
    </div>
  )
}

const cardStyle: React.CSSProperties = {
  background: 'white', borderRadius: '12px', padding: '25px',
  boxShadow: '0 2px 10px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0',
}
