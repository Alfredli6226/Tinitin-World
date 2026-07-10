'use client'

import { useState } from 'react'

type PaymentSimulateProps = {
  total: number
  primaryColor: string
  onSuccess: () => void
  onCancel: () => void
  processing: boolean
}

export default function PaymentSimulate({ total, primaryColor, onSuccess, onCancel, processing }: PaymentSimulateProps) {
  const [cardNumber, setCardNumber] = useState('')
  const [cardName, setCardName] = useState('')
  const [expiry, setExpiry] = useState('')
  const [cvv, setCvv] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSuccess()
  }

  return (
    <div style={{
      background: 'white',
      borderRadius: '12px',
      padding: '30px',
      boxShadow: '0 2px 15px rgba(0,0,0,0.1)',
      maxWidth: '450px',
      margin: '0 auto',
    }}>
      <div style={{ textAlign: 'center', marginBottom: '25px' }}>
        <div style={{ fontSize: '40px', marginBottom: '10px' }}>💳</div>
        <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#222' }}>Simulated Payment</h3>
        <p style={{ fontSize: '13px', color: '#888', marginTop: '5px' }}>
          Amount to pay: <strong style={{ color: primaryColor, fontSize: '24px' }}>RM {total.toFixed(2)}</strong>
        </p>
        <p style={{ fontSize: '12px', color: '#aaa', marginTop: '8px', background: '#fff8e1', padding: '8px 12px', borderRadius: '6px' }}>
          ⚠️ This is a simulated payment. No real charges will be made.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '15px' }}>
          <label style={{ fontSize: '13px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '5px' }}>
            Card Number
          </label>
          <input
            type="text"
            value={cardNumber}
            onChange={(e) => setCardNumber(e.target.value)}
            placeholder="4242 4242 4242 4242"
            style={inputStyle}
            required
          />
        </div>
        <div style={{ marginBottom: '15px' }}>
          <label style={{ fontSize: '13px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '5px' }}>
            Cardholder Name
          </label>
          <input
            type="text"
            value={cardName}
            onChange={(e) => setCardName(e.target.value)}
            placeholder="John Doe"
            style={inputStyle}
            required
          />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '25px' }}>
          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '5px' }}>
              Expiry
            </label>
            <input
              type="text"
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
              placeholder="MM/YY"
              style={inputStyle}
              required
            />
          </div>
          <div>
            <label style={{ fontSize: '13px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '5px' }}>
              CVV
            </label>
            <input
              type="text"
              value={cvv}
              onChange={(e) => setCvv(e.target.value)}
              placeholder="123"
              style={inputStyle}
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={processing}
          style={{
            width: '100%',
            padding: '14px',
            background: processing ? '#ccc' : primaryColor,
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontWeight: 700,
            fontSize: '16px',
            cursor: processing ? 'not-allowed' : 'pointer',
            marginBottom: '10px',
          }}
        >
          {processing ? 'Processing...' : `Pay RM ${total.toFixed(2)}`}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={processing}
          style={{
            width: '100%',
            padding: '12px',
            background: 'white',
            color: '#666',
            border: '1px solid #ddd',
            borderRadius: '8px',
            fontWeight: 600,
            fontSize: '14px',
            cursor: processing ? 'not-allowed' : 'pointer',
          }}
        >
          Cancel
        </button>
      </form>
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 14px',
  border: '1px solid #ddd',
  borderRadius: '8px',
  fontSize: '14px',
  outline: 'none',
  boxSizing: 'border-box',
}
