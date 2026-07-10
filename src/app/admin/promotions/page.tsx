'use client'

import { AuthProvider, useAuth } from '@/lib/auth-context'
import { useEffect, useState, useCallback } from 'react'

type Promotion = {
  id: string
  code: string
  description: string
  discount_type: 'percentage' | 'fixed'
  discount_value: number
  valid_from: string | null
  valid_until: string | null
  usage_limit: number | null
  usage_count: number | null
  active: boolean
  created_at: string
}

const DEFAULT_FORM = {
  code: '',
  description: '',
  discount_type: 'percentage' as 'percentage' | 'fixed',
  discount_value: '',
  valid_from: '',
  valid_until: '',
  usage_limit: '',
}

const TENANT_SLUG = 'tinitin-town'

function PromotionsContent() {
  const { user, loading } = useAuth()
  const [promotions, setPromotions] = useState<Promotion[]>([])
  const [loadingData, setLoadingData] = useState(true)
  const [message, setMessage] = useState('')
  const [form, setForm] = useState(DEFAULT_FORM)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)

  const loadPromotions = useCallback(async () => {
    setLoadingData(true)
    try {
      const res = await fetch(`/api/admin/promotions?tenant=${TENANT_SLUG}`)
      const data = await res.json()
      if (res.ok) setPromotions(data.promotions || [])
      else setMessage('Failed to load promotions.')
    } catch { setMessage('Failed to load promotions.') }
    setLoadingData(false)
  }, [])

  useEffect(() => {
    if (!loading && user) loadPromotions()
  }, [user, loading, loadPromotions])

  const resetForm = () => {
    setForm(DEFAULT_FORM)
    setEditingId(null)
    setShowForm(false)
  }

  const openEdit = (promo: Promotion) => {
    setForm({
      code: promo.code,
      description: promo.description || '',
      discount_type: promo.discount_type,
      discount_value: promo.discount_value?.toString() || '',
      valid_from: promo.valid_from ? promo.valid_from.slice(0, 10) : '',
      valid_until: promo.valid_until ? promo.valid_until.slice(0, 10) : '',
      usage_limit: promo.usage_limit?.toString() || '',
    })
    setEditingId(promo.id)
    setShowForm(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage('')

    const payload: Record<string, any> = {
      code: form.code,
      description: form.description,
      discount_type: form.discount_type,
      discount_value: Number(form.discount_value) || 0,
      valid_from: form.valid_from || null,
      valid_until: form.valid_until || null,
      usage_limit: form.usage_limit ? Number(form.usage_limit) : null,
      tenant_slug: TENANT_SLUG,
    }

    try {
      const method = editingId ? 'PUT' : 'POST'
      if (editingId) payload.id = editingId

      const res = await fetch(`/api/admin/promotions?tenant=${TENANT_SLUG}`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (res.ok) {
        resetForm()
        setMessage('Promotion saved!')
        await loadPromotions()
      } else {
        setMessage(data.error || 'Failed to save promotion')
      }
    } catch {
      setMessage('Failed to save promotion')
    }
    setSaving(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this promotion code?')) return
    try {
      const res = await fetch(`/api/admin/promotions?id=${id}&tenant=${TENANT_SLUG}`, { method: 'DELETE' })
      if (res.ok) {
        setMessage('Promotion deleted.')
        await loadPromotions()
      } else {
        const data = await res.json()
        setMessage(data.error || 'Failed to delete promotion')
      }
    } catch {
      setMessage('Failed to delete promotion')
    }
  }

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString('en-MY', { year: 'numeric', month: 'short', day: 'numeric' })
  }

  return (
    <div style={{ padding: '30px', maxWidth: '1100px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#222' }}>🏷️ Promotions</h1>
          <p style={{ color: '#888', fontSize: '14px', marginTop: '5px' }}>Manage discount codes and promotions</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true) }}
          style={{
            padding: '10px 20px', background: '#FF6B00', color: 'white',
            border: 'none', borderRadius: '6px', fontWeight: 700, cursor: 'pointer',
          }}
        >
          + Add Promotion
        </button>
      </div>

      {message && (
        <div style={{
          padding: '12px 16px', borderRadius: '8px', marginBottom: '20px',
          background: message.toLowerCase().includes('fail') || message.toLowerCase().includes('error') ? '#fff0f0' : '#e8f5e9',
          color: message.toLowerCase().includes('fail') || message.toLowerCase().includes('error') ? '#d32f2f' : '#2e7d32',
          fontSize: '13px',
          border: `1px solid ${message.toLowerCase().includes('fail') || message.toLowerCase().includes('error') ? '#ffcdd2' : '#c8e6c9'}`,
        }}>
          {message}
        </div>
      )}

      {showForm && (
        <div style={{
          background: 'white', borderRadius: '8px', padding: '25px', marginBottom: '25px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
        }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '20px', color: '#333' }}>
            {editingId ? 'Edit Promotion' : 'Add Promotion'}
          </h3>
          <form onSubmit={handleSave}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
              <FormField label="Code" required>
                <input type="text" value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  style={inputStyle} placeholder="e.g. WELCOME10" />
              </FormField>
              <FormField label="Discount Type">
                <select value={form.discount_type} onChange={e => setForm({ ...form, discount_type: e.target.value as 'percentage' | 'fixed' })}
                  style={inputStyle}>
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed (RM)</option>
                </select>
              </FormField>
              <FormField label={form.discount_type === 'percentage' ? 'Discount (%)' : 'Discount (RM)'}>
                <input type="number" step="0.01" value={form.discount_value}
                  onChange={e => setForm({ ...form, discount_value: e.target.value })}
                  style={inputStyle} placeholder="0" />
              </FormField>
              <FormField label="Usage Limit">
                <input type="number" value={form.usage_limit} onChange={e => setForm({ ...form, usage_limit: e.target.value })}
                  style={inputStyle} placeholder="Unlimited" />
              </FormField>
              <FormField label="Valid From">
                <input type="date" value={form.valid_from} onChange={e => setForm({ ...form, valid_from: e.target.value })}
                  style={inputStyle} />
              </FormField>
              <FormField label="Valid Until">
                <input type="date" value={form.valid_until} onChange={e => setForm({ ...form, valid_until: e.target.value })}
                  style={inputStyle} />
              </FormField>
              <FormField label="Description" span={2}>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                  style={{ ...inputStyle, minHeight: '60px', resize: 'vertical' }} placeholder="Description of this promotion" />
              </FormField>
            </div>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button type="button" onClick={resetForm}
                style={{ padding: '10px 20px', background: '#f5f5f5', border: '1px solid #ddd', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
                Cancel
              </button>
              <button type="submit" disabled={saving || !form.code} style={{
                padding: '10px 20px', background: saving ? '#ccc' : '#FF6B00', color: 'white',
                border: 'none', borderRadius: '6px', fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer', fontSize: '13px',
              }}>
                {saving ? 'Saving...' : editingId ? 'Update' : 'Create'}
              </button>
            </div>
          </form>
        </div>
      )}

      {loadingData ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#888' }}>Loading promotions...</div>
      ) : promotions.length === 0 ? (
        <div style={{
          background: 'white', borderRadius: '8px', padding: '40px', textAlign: 'center', boxShadow: '0 1px 5px rgba(0,0,0,0.05)',
        }}>
          <div style={{ fontSize: '40px', marginBottom: '15px' }}>🏷️</div>
          <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#555', marginBottom: '5px' }}>No promotions yet</h3>
          <p style={{ fontSize: '13px', color: '#999' }}>Click "Add Promotion" to create a discount code.</p>
        </div>
      ) : (
        <div style={{ background: 'white', borderRadius: '8px', boxShadow: '0 1px 5px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #eee' }}>
                <th style={thStyle}>Code</th>
                <th style={thStyle}>Discount</th>
                <th style={thStyle}>Valid Period</th>
                <th style={thStyle}>Usage</th>
                <th style={{ ...thStyle, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {promotions.map((promo) => {
                const isExpired = promo.valid_until && new Date(promo.valid_until) < new Date()
                return (
                  <tr key={promo.id} style={{ borderBottom: '1px solid #f0f0f0', opacity: isExpired ? 0.5 : 1 }}>
                    <td style={tdStyle}>
                      <div style={{ fontWeight: 700, fontSize: '14px', color: '#333', fontFamily: 'monospace' }}>{promo.code}</div>
                      {promo.description && <div style={{ fontSize: '11px', color: '#888' }}>{promo.description}</div>}
                    </td>
                    <td style={tdStyle}>
                      <span style={{
                        padding: '3px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 600,
                        background: '#fff3e0', color: '#e65100',
                      }}>
                        {promo.discount_type === 'percentage' ? `${promo.discount_value}%` : `RM ${Number(promo.discount_value).toFixed(2)}`}
                      </span>
                      <span style={{ fontSize: '11px', color: '#888', marginLeft: '6px', textTransform: 'capitalize' }}>
                        ({promo.discount_type === 'percentage' ? '% off' : 'fixed off'})
                      </span>
                    </td>
                    <td style={tdStyle}>
                      <div style={{ fontSize: '12px' }}>
                        {promo.valid_from ? `From: ${formatDate(promo.valid_from)}` : 'No start'}
                      </div>
                      <div style={{ fontSize: '12px', color: isExpired ? '#d32f2f' : '#888' }}>
                        {promo.valid_until ? `Until: ${formatDate(promo.valid_until)}` : 'No end'}
                        {isExpired && ' (Expired)'}
                      </div>
                    </td>
                    <td style={tdStyle}>
                      <div style={{ fontSize: '13px', fontWeight: 600 }}>
                        {promo.usage_count ?? 0}
                        {promo.usage_limit ? ` / ${promo.usage_limit}` : ' / ∞'}
                      </div>
                    </td>
                    <td style={{ ...tdStyle, textAlign: 'right' }}>
                      <button onClick={() => openEdit(promo)}
                        style={{ padding: '4px 12px', background: '#f5f5f5', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', marginRight: '6px' }}>
                        Edit
                      </button>
                      <button onClick={() => handleDelete(promo.id)}
                        style={{ padding: '4px 12px', background: '#fff0f0', border: '1px solid #ffcdd2', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', color: '#d32f2f' }}>
                        Delete
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default function AdminPromotionsPage() {
  return (
    <AuthProvider>
      <PromotionsContent />
    </AuthProvider>
  )
}

const thStyle: React.CSSProperties = {
  textAlign: 'left', padding: '14px 20px', fontSize: '13px', color: '#888', fontWeight: 600, whiteSpace: 'nowrap',
}

const tdStyle: React.CSSProperties = {
  padding: '14px 20px', fontSize: '13px', color: '#333',
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '10px 12px', border: '1px solid #ddd', borderRadius: '6px',
  fontSize: '13px', outline: 'none', boxSizing: 'border-box',
}

function FormField({ label, children, required, span }: { label: string; children: React.ReactNode; required?: boolean; span?: number }) {
  return (
    <div style={span ? { gridColumn: `span ${span}` } : undefined}>
      <label style={{ fontSize: '12px', fontWeight: 600, color: '#555', marginBottom: '6px', display: 'block' }}>
        {label}{required && <span style={{ color: '#d32f2f' }}> *</span>}
      </label>
      {children}
    </div>
  )
}
