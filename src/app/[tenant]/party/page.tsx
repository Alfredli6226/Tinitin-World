'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { useCustomerAuth } from '@/lib/customer-auth-context'
import { useTenant } from '@/lib/tenant-context'
import ComingSoon from '@/components/tenant/ComingSoon'
import VisitorForm from '@/components/tenant/VisitorForm'
import OrderSummary from '@/components/tenant/OrderSummary'
import PaymentSimulate from '@/components/tenant/PaymentSimulate'

type Package = {
  id: string
  name: string
  slug: string
  description: string | null
  price: number
  duration_days: number | null
  max_visits: number | null
  includes_guardian: boolean
  active: boolean
  package_type: string | null
  capacity: number | null
  features: string[] | null
}

type Step = 'packages' | 'form' | 'review' | 'payment' | 'confirmation'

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

export default function PartyPage() {
  const params = useParams()
  const slug = params.tenant as string
  const { user } = useCustomerAuth()
  const { isFeatureEnabled, primaryColor } = useTenant()

  if (!isFeatureEnabled('party')) {
    return <ComingSoon featureName="Birthday Parties" primaryColor={primaryColor} icon="🎉" />
  }

  const [packages, setPackages] = useState<Package[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPkg, setSelectedPkg] = useState<Package | null>(null)
  const [step, setStep] = useState<Step>('packages')
  const [form, setForm] = useState({
    childName: '',
    childAge: '',
    eventDate: '',
    timeSlot: '',
    guestCount: '10',
    addons: [] as string[],
  })
  const [visitor, setVisitor] = useState({ name: '', phone: '', email: '' })
  const [processing, setProcessing] = useState(false)
  const [orderResult, setOrderResult] = useState<any>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadPackages() {
      try {
        const res = await fetch(`/api/${slug}/packages?type=birthday`)
        if (!res.ok) {
          // Fallback: load all packages and filter by name
          const fallbackRes = await fetch(`/api/${slug}/packages`)
          const fbData = await fallbackRes.json()
          if (fallbackRes.ok && fbData.packages) {
            const filtered = fbData.packages.filter((p: Package) =>
              p.name?.toLowerCase().includes('birthday') || p.package_type === 'birthday'
            )
            setPackages(filtered)
          }
          return
        }
        const data = await res.json()
        if (data.packages) setPackages(data.packages)
      } catch {}
      setLoading(false)
    }
    loadPackages()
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

  const addonOptions = [
    { key: 'cake', label: 'Custom Cake', price: 80 },
    { key: 'goodie', label: 'Goodie Bags (per kid)', price: 15 },
    { key: 'photobooth', label: 'Photo Booth', price: 120 },
    { key: 'facepaint', label: 'Face Painting', price: 60 },
  ]

  const addonTotal = form.addons.reduce((sum, a) => {
    const opt = addonOptions.find(o => o.key === a)
    return sum + (opt?.price || 0) * (a === 'goodie' ? parseInt(form.guestCount) || 10 : 1)
  }, 0)

  const totalAmount = (selectedPkg?.price || 0) + addonTotal

  const toggleAddon = (key: string) => {
    setForm(prev => ({
      ...prev,
      addons: prev.addons.includes(key)
        ? prev.addons.filter(a => a !== key)
        : [...prev.addons, key],
    }))
  }

  const handleSelectPackage = (pkg: Package) => {
    setSelectedPkg(pkg)
    setStep('form')
    setError('')
  }

  const handleProceedToReview = () => {
    if (!form.childName || !form.childAge || !form.eventDate || !form.timeSlot || !form.guestCount) {
      setError('Please fill in all booking details')
      return
    }
    if (!visitor.name || !visitor.phone || !visitor.email) {
      setError('Please fill in your contact information')
      return
    }
    setError('')
    setStep('review')
  }

  const handlePaymentSuccess = async () => {
    setProcessing(true)
    try {
      const items = [
        {
          package_id: selectedPkg!.id,
          quantity: 1,
          unit_price: selectedPkg!.price,
          subtotal: selectedPkg!.price,
          metadata: JSON.stringify({
            child_name: form.childName,
            child_age: form.childAge,
            event_date: form.eventDate,
            time_slot: form.timeSlot,
            guest_count: parseInt(form.guestCount),
            addons: form.addons,
          }),
        },
        ...form.addons.map(a => {
          const opt = addonOptions.find(o => o.key === a)!
          const qty = a === 'goodie' ? parseInt(form.guestCount) || 10 : 1
          return {
            ticket_type_id: null as string | null,
            quantity: qty,
            unit_price: opt.price,
            subtotal: opt.price * qty,
            guest_name: null as string | null,
            metadata: JSON.stringify({ addon: a }),
          }
        }),
      ]

      const res = await fetch(`/api/${slug}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_type: 'party',
          customer: {
            id: user?.id || null,
            name: visitor.name,
            email: visitor.email,
            phone: visitor.phone,
          },
          items,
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
    setStep('packages')
    setSelectedPkg(null)
    setForm({ childName: '', childAge: '', eventDate: '', timeSlot: '', guestCount: '10', addons: [] })
    setVisitor({ name: '', phone: '', email: '' })
    setOrderResult(null)
    setError('')
  }

  if (loading) {
    return (
      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '60px 20px', textAlign: 'center', color: '#888' }}>
        Loading packages...
      </div>
    )
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '40px 20px' }}>
      {error && (
        <div style={{
          padding: '12px 16px', borderRadius: '8px', marginBottom: '20px',
          background: '#fff0f0', color: '#d32f2f', fontSize: '13px',
          border: '1px solid #ffcdd2',
        }}>
          {error}
        </div>
      )}

      <h1 style={{ fontSize: 'clamp(1.5rem, 4vw, 2rem)', fontWeight: 800, marginBottom: '10px', color: '#222' }}>
        🎉 Birthday Parties
      </h1>
      <p style={{ color: '#666', marginBottom: '30px' }}>
        Celebrate your child&apos;s birthday with unforgettable packages!
      </p>

      {step === 'packages' && (
        <>
          {packages.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#888' }}>
              <p style={{ fontSize: '40px', marginBottom: '15px' }}>🎉</p>
              <h3 style={{ fontWeight: 600, marginBottom: '5px' }}>Birthday packages coming soon!</h3>
              <p style={{ fontSize: '13px' }}>Contact us to plan your party.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
              {packages.map((pkg, idx) => (
                <div key={pkg.id} style={{
                  background: 'white', borderRadius: '12px', padding: '30px',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
                  border: `2px solid ${idx === 1 ? primaryColor : '#eee'}`,
                  position: 'relative',
                }}>
                  {idx === 1 && (
                    <div style={{
                      position: 'absolute', top: '-10px', right: '15px',
                      background: primaryColor, color: 'white', padding: '3px 12px',
                      borderRadius: '20px', fontSize: '11px', fontWeight: 700,
                    }}>
                      RECOMMENDED
                    </div>
                  )}
                  <h3 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '5px', color: '#222' }}>
                    {pkg.name}
                  </h3>
                  <p style={{ fontSize: '13px', color: '#888', marginBottom: '15px', minHeight: '40px' }}>
                    {pkg.description || 'Perfect for your celebration'}
                  </p>
                  <div style={{ fontSize: '30px', fontWeight: 800, color: primaryColor, marginBottom: '20px' }}>
                    RM {pkg.price}
                  </div>
                  {pkg.capacity && (
                    <div style={{ fontSize: '13px', color: '#666', marginBottom: '8px' }}>
                      👥 Up to {pkg.capacity} guests
                    </div>
                  )}
                  <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 20px' }}>
                    {(pkg.features || ['Party host included', 'Decorations', 'Play time']).map((f, i) => (
                      <li key={i} style={{ padding: '5px 0', fontSize: '13px', color: '#555', borderBottom: '1px solid #f5f5f5' }}>
                        ✓ {f}
                      </li>
                    ))}
                  </ul>
                  <button onClick={() => handleSelectPackage(pkg)} style={{
                    width: '100%', padding: '12px', background: primaryColor, color: 'white',
                    border: 'none', borderRadius: '6px', fontWeight: 700, cursor: 'pointer', fontSize: '15px',
                  }}>
                    Book This Package
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {step === 'form' && selectedPkg && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={cardStyle}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '20px', color: '#222' }}>
              🎂 Party Details
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <FormField label="Child&apos;s Name" required>
                <input type="text" value={form.childName} onChange={e => setForm({ ...form, childName: e.target.value })}
                  style={inputStyle} placeholder="Birthday child's name" />
              </FormField>
              <FormField label="Child&apos;s Age" required>
                <input type="number" value={form.childAge} onChange={e => setForm({ ...form, childAge: e.target.value })}
                  style={inputStyle} placeholder="Age" min="0" max="18" />
              </FormField>
              <FormField label="Event Date" required>
                <input type="date" value={form.eventDate} onChange={e => setForm({ ...form, eventDate: e.target.value })}
                  style={inputStyle} />
              </FormField>
              <FormField label="Time Slot" required>
                <select value={form.timeSlot} onChange={e => setForm({ ...form, timeSlot: e.target.value })} style={inputStyle}>
                  <option value="">Select time</option>
                  <option value="10:00-12:00">Morning (10:00 - 12:00)</option>
                  <option value="12:00-14:00">Noon (12:00 - 14:00)</option>
                  <option value="14:00-16:00">Afternoon (14:00 - 16:00)</option>
                  <option value="16:00-18:00">Late Afternoon (16:00 - 18:00)</option>
                </select>
              </FormField>
              <FormField label="Number of Guests" required>
                <input type="number" value={form.guestCount} onChange={e => setForm({ ...form, guestCount: e.target.value })}
                  style={inputStyle} min="1" max="50" />
              </FormField>
            </div>
          </div>

          <div style={cardStyle}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '15px', color: '#222' }}>
              ✨ Add-ons
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {addonOptions.map(addon => (
                <label key={addon.key} style={{
                  display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px',
                  borderRadius: '8px', border: `1px solid ${form.addons.includes(addon.key) ? primaryColor : '#eee'}`,
                  background: form.addons.includes(addon.key) ? `${primaryColor}08` : 'white',
                  cursor: 'pointer',
                }}>
                  <input type="checkbox" checked={form.addons.includes(addon.key)}
                    onChange={() => toggleAddon(addon.key)}
                    style={{ accentColor: primaryColor }} />
                  <span style={{ flex: 1, fontSize: '14px', fontWeight: 500, color: '#333' }}>{addon.label}</span>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: primaryColor }}>
                    +RM {addon.price}{addon.key === 'goodie' ? '/kid' : ''}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <VisitorForm visitor={visitor} onChange={setVisitor} />
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <button onClick={() => setStep('packages')} style={sBtn()}>Back</button>
            <button onClick={handleProceedToReview} style={pBtn(primaryColor)}>
              Review Order →
            </button>
          </div>
        </div>
      )}

      {step === 'review' && selectedPkg && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <OrderSummary items={[
            { name: `${selectedPkg.name} Package`, quantity: 1, unitPrice: selectedPkg.price, subtotal: selectedPkg.price },
            ...form.addons.map(a => {
              const opt = addonOptions.find(o => o.key === a)!
              const qty = a === 'goodie' ? parseInt(form.guestCount) || 10 : 1
              return { name: opt.label, quantity: qty, unitPrice: opt.price, subtotal: opt.price * qty }
            }),
          ]} total={totalAmount} primaryColor={primaryColor} />
          <div style={cardStyle}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '10px', color: '#222' }}>🎂 Party Details</h3>
            <p style={{ fontSize: '13px', color: '#555' }}>Child: {form.childName} (Age {form.childAge})</p>
            <p style={{ fontSize: '13px', color: '#555' }}>Date: {form.eventDate}</p>
            <p style={{ fontSize: '13px', color: '#555' }}>Time: {form.timeSlot}</p>
            <p style={{ fontSize: '13px', color: '#555' }}>Guests: {form.guestCount}</p>
            <h4 style={{ fontSize: '14px', fontWeight: 600, marginTop: '10px', color: '#222' }}>Contact</h4>
            <p style={{ fontSize: '13px', color: '#555' }}>{visitor.name} · {visitor.phone} · {visitor.email}</p>
          </div>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <button onClick={() => setStep('form')} style={sBtn()}>Back</button>
            <button onClick={() => setStep('payment')} style={pBtn(primaryColor)}>
              Proceed to Payment →
            </button>
          </div>
        </div>
      )}

      {step === 'payment' && (
        <PaymentSimulate total={totalAmount} primaryColor={primaryColor}
          onSuccess={handlePaymentSuccess} onCancel={() => setStep('review')} processing={processing} />
      )}

      {step === 'confirmation' && orderResult && (
        <Confirmation order={orderResult} primaryColor={primaryColor} onReset={resetBooking} />
      )}
    </div>
  )
}

function Confirmation({ order, primaryColor, onReset }: { order: any; primaryColor: string; onReset: () => void }) {
  return (
    <div style={{ textAlign: 'center', padding: '20px 0' }}>
      <div style={{ fontSize: '64px', marginBottom: '20px' }}>🎉</div>
      <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#222', marginBottom: '10px' }}>
        Party Booked!
      </h2>
      <p style={{ color: '#666', marginBottom: '25px' }}>
        Your birthday party has been booked successfully. We&apos;ll send you a confirmation email.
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
        <div style={{ borderTop: '2px solid #eee', paddingTop: '12px', marginTop: '5px', display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontWeight: 700, color: '#222' }}>Total Paid</span>
          <span style={{ fontWeight: 800, color: primaryColor, fontSize: '18px' }}>
            RM {(order.total_amount || 0).toFixed(2)}
          </span>
        </div>
      </div>
      <button onClick={onReset} style={pBtn(primaryColor)}>
        Plan Another Party
      </button>
    </div>
  )
}

const cardStyle: React.CSSProperties = {
  background: 'white', borderRadius: '12px', padding: '25px',
  boxShadow: '0 2px 10px rgba(0,0,0,0.06)', border: '1px solid #f0f0f0',
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '10px 14px', border: '1px solid #ddd',
  borderRadius: '8px', fontSize: '14px', outline: 'none', boxSizing: 'border-box',
}

function FormField({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) {
  return (
    <div>
      <label style={{ fontSize: '13px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '5px' }}>
        {label}{required && <span style={{ color: '#d32f2f' }}> *</span>}
      </label>
      {children}
    </div>
  )
}
