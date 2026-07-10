'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { useCart } from '@/lib/cart-context'
import CartDrawer from '@/components/tenant/CartDrawer'
import { useTenant } from '@/lib/tenant-context'
import ComingSoon from '@/components/tenant/ComingSoon'

type MerchItem = {
  id: string
  name: string
  description: string | null
  price: number
  category: string
  image_url: string | null
  stock: number
  active: boolean
  sort_order: number
}

type Step = 'browse' | 'details' | 'payment' | 'confirmation'

const CATEGORY_EMOJIS: Record<string, string> = {
  apparel: '👕',
  accessories: '👜',
  toys: '🧸',
}

export default function MerchPage() {
  const params = useParams()
  const slug = params.tenant as string
  const { items: cartItems, count, total, addItem } = useCart()

  const [merchItems, setMerchItems] = useState<MerchItem[]>([])
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [cartOpen, setCartOpen] = useState(false)
  const [step, setStep] = useState<Step>('browse')
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [processing, setProcessing] = useState(false)
  const [orderResult, setOrderResult] = useState<any>(null)
  const [error, setError] = useState('')
  const [addingId, setAddingId] = useState<string | null>(null)
  const { isFeatureEnabled, primaryColor } = useTenant()

  if (!isFeatureEnabled('merch')) {
    return <ComingSoon featureName="Merchandise" primaryColor={primaryColor} icon="🛍️" />
  }

  useEffect(() => {
    async function loadMerch() {
      try {
        const res = await fetch(`/api/${slug}/merch`)
        const data = await res.json()
        if (res.ok && data.items) setMerchItems(data.items)
      } catch {}
      setLoading(false)
    }
    loadMerch()
  }, [slug])

  const categories = ['all', ...new Set(merchItems.map(i => i.category))]

  const filteredItems = activeCategory === 'all'
    ? merchItems
    : merchItems.filter(i => i.category === activeCategory)

  const handleAddToCart = (item: MerchItem) => {
    setAddingId(item.id)
    addItem({
      id: item.id,
      itemType: 'merch',
      name: item.name,
      price: item.price,
      imageUrl: item.image_url,
    })
    setTimeout(() => setAddingId(null), 300)
  }

  const handleProceedToPayment = () => {
    if (!customerName || !customerPhone) {
      setError('Please fill in your name and phone number')
      return
    }
    setError('')
    setStep('payment')
  }

  const handlePaymentSuccess = async () => {
    setProcessing(true)
    setError('')
    try {
      const items = cartItems.map(ci => ({
        merch_item_id: ci.id,
        item_type: 'merch',
        name: ci.name,
        quantity: ci.quantity,
        unit_price: ci.price,
      }))

      const res = await fetch(`/api/${slug}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_type: 'merch',
          customer: {
            name: customerName,
            phone: customerPhone,
            email: customerEmail || `${customerPhone}@guest.tt`,
          },
          items,
          total_amount: total,
          payment_method: 'simulated',
        }),
      })
      const data = await res.json()
      if (res.ok) {
        setOrderResult(data.order)
        setStep('confirmation')
      } else {
        setError(data.error || 'Payment failed')
        setStep('details')
      }
    } catch {
      setError('Payment failed. Please try again.')
      setStep('payment')
    }
    setProcessing(false)
  }

  const resetOrder = () => {
    setStep('browse')
    setCustomerName('')
    setCustomerPhone('')
    setCustomerEmail('')
    setOrderResult(null)
    setError('')
  }

  if (loading) {
    return (
      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '60px 20px', textAlign: 'center', color: '#888' }}>
        Loading merchandise...
      </div>
    )
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '40px 20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: 'clamp(1.5rem, 4vw, 2rem)', fontWeight: 800, color: '#222' }}>
            🛍️ Merchandise
          </h1>
          <p style={{ color: '#666', marginTop: '5px' }}>
            T-shirts, caps, toys & more
          </p>
        </div>
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setCartOpen(true)}
            style={{
              background: primaryColor, color: 'white', border: 'none',
              borderRadius: '50%', width: '44px', height: '44px',
              cursor: 'pointer', fontSize: '20px', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              position: 'relative',
            }}
          >
            🛒
            {count > 0 && (
              <span style={{
                position: 'absolute', top: '-4px', right: '-4px',
                background: '#d32f2f', color: 'white', borderRadius: '50%',
                width: '20px', height: '20px', fontSize: '11px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700,
              }}>
                {count}
              </span>
            )}
          </button>
        </div>
      </div>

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
          {/* Category filter */}
          <div style={{
            display: 'flex', gap: '8px', marginBottom: '25px', overflowX: 'auto',
            flexWrap: 'nowrap', paddingBottom: '4px',
          }}>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                style={{
                  padding: '8px 16px', borderRadius: '20px', whiteSpace: 'nowrap',
                  border: activeCategory === cat ? '2px solid #FF6B00' : '1px solid #e0e0e0',
                  background: activeCategory === cat ? '#fff3e0' : 'white',
                  color: activeCategory === cat ? '#FF6B00' : '#666',
                  cursor: 'pointer', fontWeight: activeCategory === cat ? 700 : 500,
                  fontSize: '13px', textTransform: 'capitalize',
                }}
              >
                {cat === 'all' ? '✨ All' : `${CATEGORY_EMOJIS[cat] || '📦'} ${cat}`}
              </button>
            ))}
          </div>

          {/* Merch grid */}
          {filteredItems.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
              No merchandise available in this category
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: '15px',
            }}>
              {filteredItems.map(item => (
                <div key={item.id} style={{
                  background: 'white', borderRadius: '12px', padding: '16px',
                  boxShadow: '0 1px 5px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0',
                  display: 'flex', flexDirection: 'column', gap: '8px',
                  transition: 'transform 0.15s',
                  opacity: item.stock > 0 ? 1 : 0.5,
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ''; }}
                >
                  {/* Image placeholder */}
                  <div style={{
                    width: '100%', height: '120px', borderRadius: '8px',
                    background: 'linear-gradient(135deg, #f5f5f5, #e0e0e0)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '40px',
                  }}>
                    {CATEGORY_EMOJIS[item.category] || '📦'}
                  </div>

                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#222', margin: 0 }}>
                      {item.name}
                    </h3>
                    {item.description && (
                      <p style={{ fontSize: '11px', color: '#888', margin: '3px 0 0' }}>
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontSize: '17px', fontWeight: 800, color: primaryColor }}>
                        RM {item.price.toFixed(2)}
                      </span>
                      {item.stock <= 5 && item.stock > 0 && (
                        <div style={{ fontSize: '10px', color: '#e65100', marginTop: '2px' }}>
                          Only {item.stock} left
                        </div>
                      )}
                      {item.stock === 0 && (
                        <div style={{ fontSize: '10px', color: '#d32f2f', marginTop: '2px' }}>
                          Out of stock
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => handleAddToCart(item)}
                      disabled={item.stock === 0}
                      style={{
                        padding: '7px 14px', borderRadius: '8px', border: 'none',
                        background: item.stock === 0 ? '#ccc' : addingId === item.id ? '#4CAF50' : primaryColor,
                        color: 'white', fontWeight: 700, fontSize: '12px',
                        cursor: item.stock === 0 ? 'not-allowed' : 'pointer',
                      }}
                    >
                      {item.stock === 0 ? 'Sold Out' : addingId === item.id ? '✓ Added' : '+ Add'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {count > 0 && (
            <div style={{
              position: 'sticky', bottom: '20px', marginTop: '30px',
              display: 'flex', justifyContent: 'center',
            }}>
              <button
                onClick={() => setStep('details')}
                style={{
                  padding: '14px 32px', background: primaryColor, color: 'white',
                  border: 'none', borderRadius: '12px', fontWeight: 700, fontSize: '15px',
                  cursor: 'pointer', boxShadow: '0 4px 15px rgba(255,107,0,0.3)',
                  display: 'flex', alignItems: 'center', gap: '15px',
                }}
              >
                <span>🛒 {count} item{count > 1 ? 's' : ''}</span>
                <span style={{ fontSize: '18px', fontWeight: 800 }}>RM {total.toFixed(2)}</span>
                <span>→ Checkout</span>
              </button>
            </div>
          )}
        </>
      )}

      {step === 'details' && (
        <div style={{ maxWidth: '500px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '20px', color: '#222' }}>
            Checkout Details
          </h2>

          {/* Cart summary */}
          <div style={{
            background: 'white', borderRadius: '12px', padding: '20px',
            border: '1px solid #f0f0f0', marginBottom: '15px',
          }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#555', marginBottom: '10px' }}>
              🛒 Cart Items ({count})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {cartItems.map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                  <span style={{ color: '#555' }}>{item.name} × {item.quantity}</span>
                  <span style={{ fontWeight: 600 }}>RM {(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div style={{
              borderTop: '1px solid #eee', marginTop: '10px', paddingTop: '10px',
              display: 'flex', justifyContent: 'space-between',
              fontSize: '16px', fontWeight: 800, color: primaryColor,
            }}>
              <span>Total</span>
              <span>RM {total.toFixed(2)}</span>
            </div>
          </div>

          {/* Customer info */}
          <div style={{
            background: 'white', borderRadius: '12px', padding: '20px',
            border: '1px solid #f0f0f0', marginBottom: '15px',
          }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#555', marginBottom: '12px' }}>
              Your Details
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input
                type="text" placeholder="Your Name *" value={customerName}
                onChange={e => setCustomerName(e.target.value)} style={inputStyle}
              />
              <input
                type="tel" placeholder="Phone Number *" value={customerPhone}
                onChange={e => setCustomerPhone(e.target.value)} style={inputStyle}
              />
              <input
                type="email" placeholder="Email (optional)" value={customerEmail}
                onChange={e => setCustomerEmail(e.target.value)} style={inputStyle}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => setStep('browse')} style={secondaryBtnStyle}>
              ← Back
            </button>
            <button onClick={handleProceedToPayment} style={{
              flex: 1, padding: '14px', background: primaryColor, color: 'white',
              border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '15px',
              cursor: 'pointer',
            }}>
              Proceed to Payment →
            </button>
          </div>
        </div>
      )}

      {step === 'payment' && (
        <div style={{ maxWidth: '450px', margin: '0 auto' }}>
          {error && (
            <div style={{
              padding: '10px 12px', borderRadius: '8px', marginBottom: '15px',
              background: '#fff0f0', color: '#d32f2f', fontSize: '13px',
              border: '1px solid #ffcdd2',
            }}>
              {error}
            </div>
          )}
          <div style={{
            background: 'white', borderRadius: '12px', padding: '25px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.08)', border: '1px solid #f0f0f0',
          }}>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <div style={{ fontSize: '36px', marginBottom: '8px' }}>💳</div>
              <p style={{ fontSize: '14px', fontWeight: 700, color: '#222' }}>
                Pay RM {total.toFixed(2)}
              </p>
              <p style={{ fontSize: '12px', color: '#aaa', background: '#fff8e1', padding: '8px 12px', borderRadius: '6px' }}>
                ⚠️ Simulated payment — no real charges
              </p>
            </div>
            <PaymentForm
              total={total}
              primaryColor={primaryColor}
              processing={processing}
              onSuccess={handlePaymentSuccess}
              onCancel={() => setStep('details')}
            />
          </div>
        </div>
      )}

      {step === 'confirmation' && orderResult && (
        <div style={{ textAlign: 'center', padding: '20px 0', maxWidth: '450px', margin: '0 auto' }}>
          <div style={{ fontSize: '64px', marginBottom: '15px' }}>🛍️</div>
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#222', marginBottom: '8px' }}>
            Order Confirmed!
          </h2>
          <p style={{ color: '#666', marginBottom: '25px', fontSize: '14px' }}>
            Your merchandise order has been placed.
          </p>
          <div style={{
            background: 'white', borderRadius: '12px', padding: '25px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.06)', textAlign: 'left', marginBottom: '25px',
          }}>
            <div style={{ marginBottom: '15px' }}>
              <span style={{ fontSize: '11px', color: '#999' }}>Order Number</span>
              <div style={{ fontSize: '16px', fontWeight: 700, color: '#222', fontFamily: 'monospace' }}>
                {orderResult.order_number}
              </div>
            </div>
            {(orderResult.tt_order_items || []).map((item: any, i: number) => (
              <div key={i} style={{ padding: '8px 0', borderTop: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '13px', color: '#333' }}>{item.item_name || 'Item'} × {item.quantity}</span>
                <span style={{ fontSize: '13px', fontWeight: 600 }}>RM {(item.total_price || 0).toFixed(2)}</span>
              </div>
            ))}
            <div style={{
              borderTop: '2px solid #eee', paddingTop: '12px', marginTop: '5px',
              display: 'flex', justifyContent: 'space-between',
            }}>
              <span style={{ fontWeight: 700, color: '#222' }}>Total Paid</span>
              <span style={{ fontWeight: 800, color: primaryColor, fontSize: '18px' }}>
                RM {(orderResult.total_amount || 0).toFixed(2)}
              </span>
            </div>
          </div>
          <button onClick={resetOrder} style={{
            padding: '12px 32px', background: primaryColor, color: 'white',
            border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', fontSize: '15px',
          }}>
            Shop More
          </button>
        </div>
      )}

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => { setCartOpen(false); setStep('details') }}
        primaryColor={primaryColor}
      />
    </div>
  )
}

function PaymentForm({
  total, primaryColor, processing, onSuccess, onCancel,
}: {
  total: number
  primaryColor: string
  processing: boolean
  onSuccess: () => void
  onCancel: () => void
}) {
  const [cardNumber, setCardNumber] = useState('')
  const [cardName, setCardName] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvv, setCvv] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSuccess()
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ marginBottom: '14px' }}>
        <label style={{ fontSize: '12px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '4px' }}>Card Number</label>
        <input type="text" value={cardNumber} onChange={e => setCardNumber(e.target.value)} placeholder="4242 4242 4242 4242" style={inputStyle} required />
      </div>
      <div style={{ marginBottom: '14px' }}>
        <label style={{ fontSize: '12px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '4px' }}>Cardholder Name</label>
        <input type="text" value={cardName} onChange={e => setCardName(e.target.value)} placeholder="John Doe" style={inputStyle} required />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '20px' }}>
        <div>
          <label style={{ fontSize: '12px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '4px' }}>Expiry</label>
          <input type="text" value={expiry} onChange={e => setExpiry(e.target.value)} placeholder="MM/YY" style={inputStyle} required />
        </div>
        <div>
          <label style={{ fontSize: '12px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '4px' }}>CVV</label>
          <input type="text" value={cvv} onChange={e => setCvv(e.target.value)} placeholder="123" style={inputStyle} required />
        </div>
      </div>
      <button type="submit" disabled={processing} style={{
        width: '100%', padding: '14px', background: processing ? '#ccc' : primaryColor,
        color: 'white', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '16px',
        cursor: processing ? 'not-allowed' : 'pointer', marginBottom: '8px',
      }}>
        {processing ? 'Processing...' : `Pay RM ${total.toFixed(2)}`}
      </button>
      <button type="button" onClick={onCancel} disabled={processing} style={{
        width: '100%', padding: '12px', background: 'white', color: '#666',
        border: '1px solid #ddd', borderRadius: '8px', fontWeight: 600, cursor: processing ? 'not-allowed' : 'pointer',
      }}>
        Cancel
      </button>
    </form>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '10px 14px', border: '1px solid #ddd', borderRadius: '8px',
  fontSize: '14px', outline: 'none', boxSizing: 'border-box',
}

const secondaryBtnStyle: React.CSSProperties = {
  padding: '14px 20px', background: '#f5f5f5', border: '1px solid #ddd',
  borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '14px', color: '#555',
}
