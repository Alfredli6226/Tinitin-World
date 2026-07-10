'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useCustomerAuth } from '@/lib/customer-auth-context'
import { useTenant } from '@/lib/tenant-context'
import ComingSoon from '@/components/tenant/ComingSoon'

type Voucher = {
  id: string
  code: string
  recipient_name: string
  purchaser_name: string | null
  message: string | null
  value: number
  used: boolean
  created_at: string
}

type Tab = 'buy' | 'redeem' | 'history'

const primaryColor = '#FF6B00'

const VOUCHER_PACKS = [
  { value: 50, label: 'Fun Pack', emoji: '🎁' },
  { value: 100, label: 'Adventure Pack', emoji: '🎒' },
  { value: 200, label: 'Explorer Pack', emoji: '🚀' },
  { value: 500, label: 'Ultimate Pack', emoji: '👑' },
]

export default function VouchersPage() {
  const params = useParams()
  const router = useRouter()
  const slug = params.tenant as string
  const { user } = useCustomerAuth()
  const { isFeatureEnabled, primaryColor } = useTenant()

  if (!isFeatureEnabled('vouchers')) {
    return <ComingSoon featureName="Gift Vouchers" primaryColor={primaryColor} icon="🎁" />
  }

  const [tab, setTab] = useState<Tab>('buy')
  const [message, setMessage] = useState('')
  const [processing, setProcessing] = useState(false)

  // Buy form
  const [selectedValue, setSelectedValue] = useState(100)
  const [recipientName, setRecipientName] = useState('')
  const [voucherMessage, setVoucherMessage] = useState('')
  const [purchaserName, setPurchaserName] = useState('')

  // Redeem
  const [redeemCode, setRedeemCode] = useState('')

  // History
  const [vouchers, setVouchers] = useState<Voucher[]>([])
  const [loadingHistory, setLoadingHistory] = useState(false)

  useEffect(() => {
    if (tab === 'history' && user) {
      loadHistory()
    }
  }, [tab, user])

  const loadHistory = async () => {
    if (!user) return
    setLoadingHistory(true)
    try {
      const res = await fetch(`/api/${slug}/vouchers?customer_id=${user.id}`)
      const data = await res.json()
      if (res.ok && data.vouchers) setVouchers(data.vouchers)
    } catch {}
    setLoadingHistory(false)
  }

  const handleBuy = async () => {
    if (!recipientName) { setMessage('Please enter recipient name'); return }
    setProcessing(true)
    setMessage('')
    try {
      const res = await fetch(`/api/${slug}/vouchers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          purchaser_customer_id: user?.id || null,
          purchaser_name: purchaserName || user?.name || 'Anonymous',
          recipient_name: recipientName,
          message: voucherMessage,
          value: selectedValue,
        }),
      })
      const data = await res.json()
      if (res.ok) {
        setMessage(`✅ Voucher purchased! Code: ${data.voucher.code}`)
        setRecipientName('')
        setVoucherMessage('')
        loadHistory()
      } else {
        setMessage(data.error || 'Failed to purchase voucher')
      }
    } catch {
      setMessage('Failed to purchase. Please try again.')
    }
    setProcessing(false)
  }

  const handleRedeem = async () => {
    if (!redeemCode.trim()) { setMessage('Please enter a voucher code'); return }
    setProcessing(true)
    setMessage('')
    try {
      // Validate
      const checkRes = await fetch(`/api/${slug}/vouchers?code=${redeemCode.trim().toUpperCase()}`)
      if (!checkRes.ok) {
        const data = await checkRes.json()
        setMessage(data.error || 'Invalid or already used voucher')
        setProcessing(false)
        return
      }
      // Mark as used
      const res = await fetch(`/api/${slug}/vouchers`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: redeemCode.trim().toUpperCase(), used: true }),
      })
      const data = await res.json()
      if (res.ok) {
        setMessage(`✅ Voucher redeemed! Value: RM ${data.voucher.value}`)
        setRedeemCode('')
      } else {
        setMessage(data.error || 'Failed to redeem voucher')
      }
    } catch {
      setMessage('Failed to redeem. Please try again.')
    }
    setProcessing(false)
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '40px 20px' }}>
      <h1 style={{ fontSize: 'clamp(1.5rem, 4vw, 2rem)', fontWeight: 800, marginBottom: '10px', color: '#222' }}>
        🎁 Gift Vouchers
      </h1>
      <p style={{ color: '#666', marginBottom: '30px' }}>
        Give the gift of fun! Purchase vouchers or redeem one.
      </p>

      {message && (
        <div style={{
          padding: '12px 16px', borderRadius: '8px', marginBottom: '20px',
          background: message.startsWith('✅') ? '#e8f5e9' : '#fff0f0',
          color: message.startsWith('✅') ? '#2e7d32' : '#d32f2f', fontSize: '13px',
        }}>
          {message}
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0', marginBottom: '30px', borderBottom: '2px solid #eee' }}>
        {(['buy', 'redeem', 'history'] as Tab[]).map(t => (
          <button key={t} onClick={() => { setTab(t); setMessage('') }}
            style={{
              padding: '12px 24px', background: 'none', border: 'none',
              borderBottom: `3px solid ${tab === t ? primaryColor : 'transparent'}`,
              color: tab === t ? primaryColor : '#888',
              fontWeight: 700, fontSize: '14px', cursor: 'pointer',
              textTransform: 'capitalize',
            }}>
            {t === 'buy' ? '🎁 Buy Voucher' : t === 'redeem' ? '🎟️ Redeem' : '📜 History'}
          </button>
        ))}
      </div>

      {tab === 'buy' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Voucher packs */}
          <div style={cardStyle}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '15px', color: '#222' }}>Select Value</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '12px' }}>
              {VOUCHER_PACKS.map(pack => (
                <div key={pack.value} onClick={() => setSelectedValue(pack.value)}
                  style={{
                    padding: '20px', borderRadius: '12px', textAlign: 'center', cursor: 'pointer',
                    border: `2px solid ${selectedValue === pack.value ? primaryColor : '#eee'}`,
                    background: selectedValue === pack.value ? `${primaryColor}08` : 'white',
                  }}>
                  <div style={{ fontSize: '32px', marginBottom: '5px' }}>{pack.emoji}</div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#555', marginBottom: '4px' }}>{pack.label}</div>
                  <div style={{ fontSize: '22px', fontWeight: 800, color: primaryColor }}>RM {pack.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Recipient form */}
          <div style={cardStyle}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '15px', color: '#222' }}>Voucher Details</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '5px' }}>
                  Recipient Name <span style={{ color: '#d32f2f' }}>*</span>
                </label>
                <input type="text" value={recipientName} onChange={e => setRecipientName(e.target.value)}
                  style={inputStyle} placeholder="Who&apos;s this for?" />
              </div>
              <div>
                <label style={{ fontSize: '13px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '5px' }}>
                  Your Name
                </label>
                <input type="text" value={purchaserName} onChange={e => setPurchaserName(e.target.value)}
                  style={inputStyle} placeholder="From..." />
              </div>
              <div style={{ gridColumn: 'span 2' } as React.CSSProperties}>
                <label style={{ fontSize: '13px', fontWeight: 600, color: '#555', display: 'block', marginBottom: '5px' }}>
                  Message (optional)
                </label>
                <textarea value={voucherMessage} onChange={e => setVoucherMessage(e.target.value)}
                  style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }}
                  placeholder="Write a personal message..." />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <button onClick={handleBuy} disabled={processing || !recipientName} style={{
              padding: '14px 48px', background: processing ? '#ccc' : primaryColor,
              color: 'white', border: 'none', borderRadius: '8px',
              fontWeight: 700, fontSize: '16px',
              cursor: processing || !recipientName ? 'not-allowed' : 'pointer',
            }}>
              {processing ? 'Purchasing...' : `Buy RM ${selectedValue} Voucher`}
            </button>
          </div>
        </div>
      )}

      {tab === 'redeem' && (
        <div style={{ maxWidth: '450px', margin: '0 auto', textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '15px' }}>🎟️</div>
          <p style={{ color: '#666', marginBottom: '20px', fontSize: '14px' }}>
            Enter your voucher code to apply it to your next booking.
          </p>
          <div style={cardStyle}>
            <input type="text" value={redeemCode} onChange={e => setRedeemCode(e.target.value.toUpperCase())}
              style={{
                ...inputStyle, textAlign: 'center', fontSize: '18px',
                fontFamily: 'monospace', letterSpacing: '3px',
                textTransform: 'uppercase',
              }}
              placeholder="XXXX-XXXX-XXX"
            />
            <button onClick={handleRedeem} disabled={processing || !redeemCode.trim()} style={{
              marginTop: '15px', width: '100%', padding: '14px',
              background: processing ? '#ccc' : primaryColor, color: 'white',
              border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '16px',
              cursor: processing || !redeemCode.trim() ? 'not-allowed' : 'pointer',
            }}>
              {processing ? 'Checking...' : 'Redeem Voucher'}
            </button>
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div>
          {!user ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <p style={{ color: '#888' }}>Please login to view your voucher history.</p>
              <a href={`/${slug}/login?redirect=/${slug}/vouchers`}
                style={{ color: primaryColor, fontWeight: 600, fontSize: '14px' }}>
                Login →
              </a>
            </div>
          ) : loadingHistory ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#888' }}>Loading...</div>
          ) : vouchers.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#888' }}>
              <div style={{ fontSize: '40px', marginBottom: '10px' }}>🎁</div>
              <p style={{ fontSize: '14px' }}>No vouchers yet.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '12px' }}>
              {vouchers.map(v => (
                <div key={v.id} style={{
                  background: 'white', borderRadius: '12px', padding: '20px',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
                  border: `1px solid ${v.used ? '#eee' : '#e8f5e9'}`,
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  flexWrap: 'wrap', gap: '10px',
                }}>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: '#222', fontFamily: 'monospace' }}>
                      {v.code}
                    </div>
                    <div style={{ fontSize: '13px', color: '#666' }}>
                      For: {v.recipient_name}
                    </div>
                    {v.message && (
                      <div style={{ fontSize: '12px', color: '#999', fontStyle: 'italic' }}>
                        &ldquo;{v.message}&rdquo;
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '20px', fontWeight: 800, color: v.used ? '#999' : primaryColor }}>
                      RM {v.value}
                    </div>
                    <div style={{
                      padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 600,
                      background: v.used ? '#f0f0f0' : '#e8f5e9',
                      color: v.used ? '#888' : '#2e7d32',
                    }}>
                      {v.used ? 'Redeemed' : 'Active'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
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
