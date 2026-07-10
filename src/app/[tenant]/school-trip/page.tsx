'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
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
  active: boolean
  package_type: string | null
  capacity: number | null
}

type Step = 'info' | 'students' | 'review' | 'payment' | 'confirmation'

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

export default function SchoolTripPage() {
  const params = useParams()
  const slug = params.tenant as string
  const { isFeatureEnabled, primaryColor } = useTenant()

  if (!isFeatureEnabled('school_trip')) {
    return <ComingSoon featureName="School Trips" primaryColor={primaryColor} icon="🏫" />
  }

  const [packages, setPackages] = useState<Package[]>([])
  const [loadingPkgs, setLoadingPkgs] = useState(true)
  const [selectedPkg, setSelectedPkg] = useState<Package | null>(null)
  const [step, setStep] = useState<Step>('info')
  const [form, setForm] = useState({
    schoolName: '',
    teacherName: '',
    teacherContact: '',
    studentCount: '20',
    eventDate: '',
    timeSlot: '',
    specialNotes: '',
  })
  const [students, setStudents] = useState<string[]>([])
  const [visitor, setVisitor] = useState({ name: '', phone: '', email: '' })
  const [processing, setProcessing] = useState(false)
  const [orderResult, setOrderResult] = useState<any>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/${slug}/packages?type=school`)
        const data = await res.json()
        if (res.ok && data.packages) setPackages(data.packages)
      } catch {}
      setLoadingPkgs(false)
    }
    load()
  }, [slug])

  const studentCount = parseInt(form.studentCount) || 0
  const unitPrice = selectedPkg?.price || 15
  const totalAmount = studentCount * unitPrice

  const handleStudentCountChange = (count: number) => {
    const capped = Math.max(1, Math.min(200, count))
    setForm(prev => ({ ...prev, studentCount: String(capped) }))
    setStudents(Array(capped).fill('').map((_, i) => students[i] || ''))
  }

  const handleProceedToStudents = () => {
    if (!selectedPkg) { setError('Please select a package'); return }
    if (!form.schoolName || !form.teacherName || !form.teacherContact || !form.eventDate) {
      setError('Please fill in all school details')
      return
    }
    if (!visitor.name || !visitor.phone || !visitor.email) {
      setError('Please fill in your contact information')
      return
    }
    setError('')
    setStep('students')
  }

  const handleProceedToReview = () => {
    const emptyStudents = students.some(s => !s.trim())
    if (emptyStudents) {
      setError('Please enter names for all students')
      return
    }
    setError('')
    setStep('review')
  }

  const handlePaymentSuccess = async () => {
    setProcessing(true)
    try {
      const items = students.filter(name => name.trim()).map(name => ({
        ticket_type_id: null,
        package_id: selectedPkg?.id || null,
        quantity: 1,
        unit_price: unitPrice,
        guest_name: name.trim(),
        metadata: JSON.stringify({ school: form.schoolName, student_name: name.trim() }),
      }))

      const res = await fetch(`/api/${slug}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_type: 'school_trip',
          customer: {
            id: null,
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
    setStep('info')
    setSelectedPkg(null)
    setForm({ schoolName: '', teacherName: '', teacherContact: '', studentCount: '20', eventDate: '', timeSlot: '', specialNotes: '' })
    setStudents([])
    setVisitor({ name: '', phone: '', email: '' })
    setOrderResult(null)
    setError('')
  }

  if (loadingPkgs) {
    return (
      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '60px 20px', textAlign: 'center', color: '#888' }}>
        Loading...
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
        🏫 School Trips
      </h1>
      <p style={{ color: '#666', marginBottom: '30px' }}>
        Educational and fun field trips for schools and daycare centers.
      </p>

      {/* What We Offer */}
      <section style={cardStyle}>
        <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '15px', color: '#222' }}>What We Offer</h2>
        <div style={{ display: 'grid', gap: '12px' }}>
          {[
            { title: 'Guided Play Sessions', desc: 'Structured play activities supervised by our trained staff' },
            { title: 'Educational Workshops', desc: 'Interactive learning through play and group activities' },
            { title: 'Group Discounts', desc: 'Special rates for school groups' },
            { title: 'Flexible Scheduling', desc: 'Morning or afternoon sessions to fit your timetable' },
            { title: 'Safety First', desc: 'Fully supervised environment with safety protocols' },
          ].map((item, i) => (
            <div key={i} style={{ display: 'flex', gap: '12px', padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
              <div style={{
                width: '28px', height: '28px', borderRadius: '50%',
                background: `${primaryColor}15`, color: primaryColor,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, fontSize: '13px', minWidth: '28px',
              }}>
                {i + 1}
              </div>
              <div>
                <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#333', marginBottom: '2px' }}>{item.title}</h3>
                <p style={{ fontSize: '13px', color: '#888', margin: 0 }}>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {step === 'info' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '20px' }}>
          {/* Package Selection */}
          {packages.length > 0 && (
            <div style={cardStyle}>
              <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '15px', color: '#222' }}>Select Package</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                {packages.map(pkg => (
                  <div key={pkg.id} onClick={() => { setSelectedPkg(pkg); setError('') }}
                    style={{
                      padding: '12px 20px', borderRadius: '8px',
                      border: `2px solid ${selectedPkg?.id === pkg.id ? primaryColor : '#eee'}`,
                      background: selectedPkg?.id === pkg.id ? `${primaryColor}08` : 'white',
                      cursor: 'pointer', flex: 1, minWidth: '200px',
                    }}>
                    <div style={{ fontWeight: 700, fontSize: '15px', color: '#222' }}>{pkg.name}</div>
                    <div style={{ fontWeight: 800, color: primaryColor, fontSize: '18px' }}>RM {pkg.price}/student</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={cardStyle}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '20px', color: '#222' }}>
              🏫 School Details
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <FormField label="School Name" required span={2}>
                <input type="text" value={form.schoolName} onChange={e => setForm({ ...form, schoolName: e.target.value })}
                  style={inputStyle} placeholder="Enter school name" />
              </FormField>
              <FormField label="Teacher in Charge" required>
                <input type="text" value={form.teacherName} onChange={e => setForm({ ...form, teacherName: e.target.value })}
                  style={inputStyle} placeholder="Teacher's name" />
              </FormField>
              <FormField label="Contact Number" required>
                <input type="tel" value={form.teacherContact} onChange={e => setForm({ ...form, teacherContact: e.target.value })}
                  style={inputStyle} placeholder="012-345 6789" />
              </FormField>
              <FormField label="Event Date" required>
                <input type="date" value={form.eventDate} onChange={e => setForm({ ...form, eventDate: e.target.value })}
                  style={inputStyle} />
              </FormField>
              <FormField label="Time Slot">
                <select value={form.timeSlot} onChange={e => setForm({ ...form, timeSlot: e.target.value })} style={inputStyle}>
                  <option value="">Select time</option>
                  <option value="09:00-11:00">Morning (09:00 - 11:00)</option>
                  <option value="10:00-12:00">Late Morning (10:00 - 12:00)</option>
                  <option value="14:00-16:00">Afternoon (14:00 - 16:00)</option>
                </select>
              </FormField>
              <FormField label="Number of Students" required>
                <input type="number" value={form.studentCount} onChange={e => handleStudentCountChange(parseInt(e.target.value) || 0)}
                  style={inputStyle} min="1" max="200" />
              </FormField>
              <FormField label="Special Notes" span={2}>
                <textarea value={form.specialNotes} onChange={e => setForm({ ...form, specialNotes: e.target.value })}
                  style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }} placeholder="Any special requirements..." />
              </FormField>
            </div>
          </div>

          <VisitorForm visitor={visitor} onChange={setVisitor} />
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <button onClick={() => setStep('info')} style={sBtn()}>Back</button>
            <button onClick={handleProceedToStudents} style={pBtn(primaryColor)}>
              Enter Student Names ({studentCount} students) →
            </button>
          </div>
        </div>
      )}

      {step === 'students' && (
        <div style={cardStyle}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '15px', color: '#222' }}>
            👦 Student Names
          </h3>
          <p style={{ fontSize: '13px', color: '#888', marginBottom: '15px' }}>
            Enter the name of each student ({studentCount} total). Each name will get its own QR code.
          </p>
          <div style={{ display: 'grid', gap: '8px', maxHeight: '400px', overflowY: 'auto' }}>
            {students.map((name, i) => (
              <div key={i} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#999', minWidth: '28px' }}>{i + 1}.</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    const next = [...students]
                    next[i] = e.target.value
                    setStudents(next)
                  }}
                  style={inputStyle}
                  placeholder={`Student ${i + 1} name`}
                />
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
            <button onClick={() => setStep('info')} style={sBtn()}>Back</button>
            <button onClick={handleProceedToReview} style={pBtn(primaryColor)}>
              Review Order →
            </button>
          </div>
        </div>
      )}

      {step === 'review' && selectedPkg && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <OrderSummary items={[
            { name: `${form.schoolName} - School Trip (${selectedPkg.name || 'Standard'})`, quantity: studentCount, unitPrice, subtotal: totalAmount },
          ]} total={totalAmount} primaryColor={primaryColor} />
          <div style={cardStyle}>
            <h3 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '10px', color: '#222' }}>🏫 Trip Details</h3>
            <p style={{ fontSize: '13px', color: '#555' }}>School: {form.schoolName}</p>
            <p style={{ fontSize: '13px', color: '#555' }}>Teacher: {form.teacherName} ({form.teacherContact})</p>
            <p style={{ fontSize: '13px', color: '#555' }}>Date: {form.eventDate} · {form.timeSlot}</p>
            <p style={{ fontSize: '13px', color: '#555' }}>Students: {studentCount}</p>
            <h4 style={{ fontSize: '14px', fontWeight: 600, marginTop: '10px', color: '#222' }}>Contact</h4>
            <p style={{ fontSize: '13px', color: '#555' }}>{visitor.name} · {visitor.phone} · {visitor.email}</p>
          </div>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <button onClick={() => setStep('students')} style={sBtn()}>Back</button>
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
        <div style={{ textAlign: 'center', padding: '20px 0' }}>
          <div style={{ fontSize: '64px', marginBottom: '20px' }}>🎉</div>
          <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#222', marginBottom: '10px' }}>
            School Trip Booked!
          </h2>
          <p style={{ color: '#666', marginBottom: '25px' }}>
            Your school trip has been booked. QR codes will be generated for each student.
          </p>
          <div style={{
            background: 'white', borderRadius: '12px', padding: '25px',
            boxShadow: '0 2px 10px rgba(0,0,0,0.06)', textAlign: 'left',
            maxWidth: '450px', margin: '0 auto 30px',
          }}>
            <div style={{ marginBottom: '15px' }}>
              <span style={{ fontSize: '12px', color: '#999' }}>Order Number</span>
              <div style={{ fontSize: '16px', fontWeight: 700, color: '#222', fontFamily: 'monospace' }}>
                {orderResult.order_number}
              </div>
            </div>
            <div style={{ padding: '8px 0', borderTop: '1px solid #f0f0f0' }}>
              <div style={{ fontSize: '14px', color: '#333' }}>{form.schoolName} · {studentCount} students</div>
            </div>
            <div style={{ borderTop: '2px solid #eee', paddingTop: '12px', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontWeight: 700, color: '#222' }}>Total Paid</span>
              <span style={{ fontWeight: 800, color: primaryColor, fontSize: '18px' }}>
                RM {(orderResult.total_amount || 0).toFixed(2)}
              </span>
            </div>
          </div>
          <button onClick={resetBooking} style={pBtn(primaryColor)}>
            Book Another Trip
          </button>
        </div>
      )}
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

function FormField({ label, children, required, span }: { label: string; children: React.ReactNode; required?: boolean; span?: number }) {
  return (
    <div style={span ? { gridColumn: `span ${span}` } : undefined}>
      <label style={{ fontSize: '13px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '5px' }}>
        {label}{required && <span style={{ color: '#d32f2f' }}> *</span>}
      </label>
      {children}
    </div>
  )
}
