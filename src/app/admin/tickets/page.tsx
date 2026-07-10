'use client'

import { AuthProvider, useAuth } from '@/lib/auth-context'
import { useEffect, useState, useCallback } from 'react'

type TicketType = {
  id: string
  name: string
  slug: string
  description: string
  min_age: number | null
  max_age: number | null
  base_price: number
  peak_price: number | null
  category: string
  active: boolean
  created_at: string
}

const DEFAULT_FORM = {
  name: '',
  description: '',
  min_age: '',
  max_age: '',
  base_price: '',
  peak_price: '',
  category: 'general',
  active: true,
}

const TENANT_SLUG = 'tinitin-town'

function TicketsContent() {
  const { user, loading } = useAuth()
  const [tickets, setTickets] = useState<TicketType[]>([])
  const [loadingData, setLoadingData] = useState(true)
  const [message, setMessage] = useState('')
  const [form, setForm] = useState(DEFAULT_FORM)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)

  const loadTickets = useCallback(async () => {
    setLoadingData(true)
    try {
      const res = await fetch(`/api/admin/tickets?tenant=${TENANT_SLUG}`)
      const data = await res.json()
      if (res.ok) setTickets(data.tickets || [])
      else setMessage('Failed to load tickets.')
    } catch { setMessage('Failed to load tickets.') }
    setLoadingData(false)
  }, [])

  useEffect(() => {
    if (!loading && user) loadTickets()
  }, [user, loading, loadTickets])

  const resetForm = () => {
    setForm(DEFAULT_FORM)
    setEditingId(null)
    setShowForm(false)
  }

  const openEdit = (ticket: TicketType) => {
    setForm({
      name: ticket.name || '',
      description: ticket.description || '',
      min_age: ticket.min_age?.toString() || '',
      max_age: ticket.max_age?.toString() || '',
      base_price: ticket.base_price?.toString() || '',
      peak_price: ticket.peak_price?.toString() || '',
      category: ticket.category || 'general',
      active: ticket.active,
    })
    setEditingId(ticket.id)
    setShowForm(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage('')

    const payload: Record<string, any> = {
      name: form.name,
      description: form.description,
      min_age: form.min_age ? Number(form.min_age) : null,
      max_age: form.max_age ? Number(form.max_age) : null,
      base_price: Number(form.base_price) || 0,
      peak_price: form.peak_price ? Number(form.peak_price) : null,
      category: form.category,
      active: form.active,
      tenant_slug: TENANT_SLUG,
    }

    try {
      const url = editingId
        ? `/api/admin/tickets?tenant=${TENANT_SLUG}`
        : `/api/admin/tickets?tenant=${TENANT_SLUG}`
      const method = editingId ? 'PUT' : 'POST'
      if (editingId) payload.id = editingId

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (res.ok) {
        resetForm()
        await loadTickets()
      } else {
        setMessage(data.error || 'Failed to save ticket')
      }
    } catch {
      setMessage('Failed to save ticket')
    }
    setSaving(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this ticket type? This cannot be undone.')) return
    try {
      const res = await fetch(`/api/admin/tickets?id=${id}&tenant=${TENANT_SLUG}`, { method: 'DELETE' })
      if (res.ok) {
        await loadTickets()
      } else {
        const data = await res.json()
        setMessage(data.error || 'Failed to delete ticket')
      }
    } catch {
      setMessage('Failed to delete ticket')
    }
  }

  return (
    <div style={{ padding: '30px', maxWidth: '1100px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#222' }}>🎟️ Tickets</h1>
          <p style={{ color: '#888', fontSize: '14px', marginTop: '5px' }}>Manage ticket types and pricing</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true) }}
          style={{
            padding: '10px 20px',
            background: '#FF6B00',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          + Add Ticket Type
        </button>
      </div>

      {message && (
        <div style={{
          padding: '12px 16px', borderRadius: '8px', marginBottom: '20px',
          background: message.includes('Failed') || message.includes('Error') ? '#fff0f0' : '#e8f5e9',
          color: message.includes('Failed') || message.includes('Error') ? '#d32f2f' : '#2e7d32',
          fontSize: '13px', border: `1px solid ${message.includes('Failed') || message.includes('Error') ? '#ffcdd2' : '#c8e6c9'}`,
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
            {editingId ? 'Edit Ticket Type' : 'Add Ticket Type'}
          </h3>
          <form onSubmit={handleSave}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
              <FormField label="Name" required>
                <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                  style={inputStyle} placeholder="e.g. Toddler" />
              </FormField>
              <FormField label="Category">
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                  style={inputStyle}>
                  <option value="infant">Infant</option>
                  <option value="toddler">Toddler</option>
                  <option value="kid">Kid</option>
                  <option value="teen">Teen</option>
                  <option value="adult">Adult</option>
                  <option value="senior">Senior</option>
                  <option value="bulk">Bulk</option>
                  <option value="general">General</option>
                </select>
              </FormField>
              <FormField label="Base Price (RM)">
                <input type="number" step="0.01" value={form.base_price} onChange={e => setForm({ ...form, base_price: e.target.value })}
                  style={inputStyle} placeholder="0.00" />
              </FormField>
              <FormField label="Peak Price (RM)">
                <input type="number" step="0.01" value={form.peak_price} onChange={e => setForm({ ...form, peak_price: e.target.value })}
                  style={inputStyle} placeholder="Optional" />
              </FormField>
              <FormField label="Min Age">
                <input type="number" value={form.min_age} onChange={e => setForm({ ...form, min_age: e.target.value })}
                  style={inputStyle} placeholder="Optional" />
              </FormField>
              <FormField label="Max Age">
                <input type="number" value={form.max_age} onChange={e => setForm({ ...form, max_age: e.target.value })}
                  style={inputStyle} placeholder="Optional" />
              </FormField>
              <FormField label="Description" span={2}>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                  style={{ ...inputStyle, minHeight: '60px', resize: 'vertical' }} placeholder="Description" />
              </FormField>
              <FormField label="Active">
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.active} onChange={e => setForm({ ...form, active: e.target.checked })} />
                  <span style={{ fontSize: '13px', color: '#666' }}>{form.active ? 'Active' : 'Inactive'}</span>
                </label>
              </FormField>
            </div>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button type="button" onClick={resetForm}
                style={{ padding: '10px 20px', background: '#f5f5f5', border: '1px solid #ddd', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
                Cancel
              </button>
              <button type="submit" disabled={saving || !form.name}
                style={{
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
        <div style={{ textAlign: 'center', padding: '40px', color: '#888' }}>Loading tickets...</div>
      ) : tickets.length === 0 ? (
        <div style={{
          background: 'white', borderRadius: '8px', padding: '40px', textAlign: 'center', boxShadow: '0 1px 5px rgba(0,0,0,0.05)',
        }}>
          <div style={{ fontSize: '40px', marginBottom: '15px' }}>🎟️</div>
          <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#555', marginBottom: '5px' }}>No ticket types yet</h3>
          <p style={{ fontSize: '13px', color: '#999' }}>Click "Add Ticket Type" to create one.</p>
        </div>
      ) : (
        <div style={{ background: 'white', borderRadius: '8px', boxShadow: '0 1px 5px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #eee' }}>
                <th style={thStyle}>Name</th>
                <th style={thStyle}>Category</th>
                <th style={thStyle}>Base Price</th>
                <th style={thStyle}>Peak Price</th>
                <th style={thStyle}>Ages</th>
                <th style={thStyle}>Status</th>
                <th style={{ ...thStyle, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((ticket) => (
                <tr key={ticket.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={tdStyle}>
                    <div style={{ fontWeight: 600, fontSize: '14px', color: '#333' }}>{ticket.name}</div>
                    <div style={{ fontSize: '11px', color: '#aaa' }}>{ticket.slug}</div>
                  </td>
                  <td style={{ ...tdStyle, textTransform: 'capitalize' }}>{ticket.category}</td>
                  <td style={{ ...tdStyle, fontWeight: 700, color: '#FF6B00' }}>RM {Number(ticket.base_price).toFixed(2)}</td>
                  <td style={tdStyle}>{ticket.peak_price ? `RM ${Number(ticket.peak_price).toFixed(2)}` : '—'}</td>
                  <td style={tdStyle}>
                    {ticket.min_age !== null || ticket.max_age !== null
                      ? `${ticket.min_age ?? 0} - ${ticket.max_age ?? '∞'}`
                      : 'All ages'}
                  </td>
                  <td style={tdStyle}>
                    <span style={{
                      padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 600,
                      background: ticket.active ? '#e8f5e9' : '#f5f5f5',
                      color: ticket.active ? '#2e7d32' : '#999',
                    }}>
                      {ticket.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={{ ...tdStyle, textAlign: 'right' }}>
                    <button onClick={() => openEdit(ticket)}
                      style={{ padding: '4px 12px', background: '#f5f5f5', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', marginRight: '6px' }}>
                      Edit
                    </button>
                    <button onClick={() => handleDelete(ticket.id)}
                      style={{ padding: '4px 12px', background: '#fff0f0', border: '1px solid #ffcdd2', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', color: '#d32f2f' }}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default function AdminTicketsPage() {
  return (
    <AuthProvider>
      <TicketsContent />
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
