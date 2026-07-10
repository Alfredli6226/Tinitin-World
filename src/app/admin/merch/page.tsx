'use client'

import { AuthProvider, useAuth } from '@/lib/auth-context'
import { useEffect, useState, useCallback } from 'react'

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
  created_at: string
}

const CATEGORY_EMOJIS: Record<string, string> = {
  apparel: '👕',
  accessories: '👜',
  toys: '🧸',
}

const DEFAULT_FORM = {
  name: '',
  description: '',
  price: '',
  category: 'apparel',
  image_url: '',
  stock: '10',
  active: true,
  sort_order: '0',
}

const TENANT_SLUG = 'tinitin-town'

function MerchContent() {
  const { user, loading } = useAuth()
  const [items, setItems] = useState<MerchItem[]>([])
  const [loadingData, setLoadingData] = useState(true)
  const [message, setMessage] = useState('')
  const [form, setForm] = useState(DEFAULT_FORM)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)

  const loadItems = useCallback(async () => {
    setLoadingData(true)
    try {
      const res = await fetch(`/api/admin/merch?tenant=${TENANT_SLUG}`)
      const data = await res.json()
      if (res.ok) setItems(data.items || [])
      else setMessage('Failed to load merch items.')
    } catch { setMessage('Failed to load merch items.') }
    setLoadingData(false)
  }, [])

  useEffect(() => {
    if (!loading && user) loadItems()
  }, [user, loading, loadItems])

  const resetForm = () => {
    setForm(DEFAULT_FORM)
    setEditingId(null)
    setShowForm(false)
  }

  const openEdit = (item: MerchItem) => {
    setForm({
      name: item.name || '',
      description: item.description || '',
      price: item.price?.toString() || '',
      category: item.category || 'apparel',
      image_url: item.image_url || '',
      stock: item.stock?.toString() || '0',
      active: item.active,
      sort_order: item.sort_order?.toString() || '0',
    })
    setEditingId(item.id)
    setShowForm(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage('')

    const payload: Record<string, any> = {
      name: form.name,
      description: form.description || '',
      price: Number(form.price) || 0,
      category: form.category,
      image_url: form.image_url || null,
      stock: Number(form.stock) || 0,
      active: form.active,
      sort_order: Number(form.sort_order) || 0,
      tenant_slug: TENANT_SLUG,
    }

    try {
      const method = editingId ? 'PUT' : 'POST'
      if (editingId) payload.id = editingId

      const res = await fetch(`/api/admin/merch?tenant=${TENANT_SLUG}`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (res.ok) {
        resetForm()
        loadItems()
      } else {
        setMessage(data.error || 'Failed to save merch item')
      }
    } catch {
      setMessage('Failed to save merch item')
    }
    setSaving(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this merch item? This cannot be undone.')) return
    try {
      const res = await fetch(`/api/admin/merch?id=${id}&tenant=${TENANT_SLUG}`, { method: 'DELETE' })
      if (res.ok) loadItems()
      else {
        const data = await res.json()
        setMessage(data.error || 'Failed to delete merch item')
      }
    } catch {
      setMessage('Failed to delete merch item')
    }
  }

  return (
    <div style={{ padding: '30px', maxWidth: '1100px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#222' }}>🛍️ Merchandise</h1>
          <p style={{ color: '#888', fontSize: '14px', marginTop: '5px' }}>Manage merchandise items for the shop</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true) }}
          style={{
            padding: '10px 20px', background: '#FF6B00', color: 'white',
            border: 'none', borderRadius: '6px', fontWeight: 700, cursor: 'pointer',
          }}
        >
          + Add Merch Item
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
            {editingId ? 'Edit Merch Item' : 'Add Merch Item'}
          </h3>
          <form onSubmit={handleSave}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
              <FormField label="Name" required>
                <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                  style={inputStyle} placeholder="e.g. TiniTin T-Shirt" />
              </FormField>
              <FormField label="Price (RM)">
                <input type="number" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })}
                  style={inputStyle} placeholder="0.00" />
              </FormField>
              <FormField label="Category">
                <input type="text" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                  style={inputStyle} placeholder="e.g. apparel, accessories, toys" />
              </FormField>
              <FormField label="Stock">
                <input type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })}
                  style={inputStyle} placeholder="0" />
              </FormField>
              <FormField label="Sort Order">
                <input type="number" value={form.sort_order} onChange={e => setForm({ ...form, sort_order: e.target.value })}
                  style={inputStyle} placeholder="0" />
              </FormField>
              <FormField label="Image URL">
                <input type="text" value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })}
                  style={inputStyle} placeholder="https://..." />
              </FormField>
              <FormField label="Active">
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.active}
                    onChange={e => setForm({ ...form, active: e.target.checked })} />
                  <span style={{ fontSize: '13px', color: '#666' }}>{form.active ? 'Active' : 'Inactive'}</span>
                </label>
              </FormField>
              <FormField label="Description" span={2}>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                  style={{ ...inputStyle, minHeight: '60px', resize: 'vertical' }} placeholder="Item description" />
              </FormField>
            </div>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button type="button" onClick={resetForm}
                style={{ padding: '10px 20px', background: '#f5f5f5', border: '1px solid #ddd', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
                Cancel
              </button>
              <button type="submit" disabled={saving || !form.name} style={{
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
        <div style={{ textAlign: 'center', padding: '40px', color: '#888' }}>Loading merch items...</div>
      ) : items.length === 0 ? (
        <div style={{
          background: 'white', borderRadius: '8px', padding: '40px', textAlign: 'center', boxShadow: '0 1px 5px rgba(0,0,0,0.05)',
        }}>
          <div style={{ fontSize: '40px', marginBottom: '15px' }}>🛍️</div>
          <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#555', marginBottom: '5px' }}>No merch items yet</h3>
          <p style={{ fontSize: '13px', color: '#999' }}>Click "Add Merch Item" to create one.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '15px' }}>
          {items.map(item => (
            <div key={item.id} style={{
              background: 'white', borderRadius: '8px', padding: '18px 22px',
              boxShadow: '0 1px 5px rgba(0,0,0,0.05)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              borderLeft: `4px solid ${item.active ? '#4CAF50' : '#ccc'}`,
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                  <span>{CATEGORY_EMOJIS[item.category] || '📦'}</span>
                  <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#333', margin: 0 }}>{item.name}</h3>
                  <span style={{
                    padding: '2px 8px', borderRadius: '10px', fontSize: '10px', fontWeight: 600,
                    background: item.active ? '#e8f5e9' : '#f5f5f5',
                    color: item.active ? '#2e7d32' : '#999',
                  }}>
                    {item.active ? 'Active' : 'Inactive'}
                  </span>
                  <span style={{
                    padding: '2px 8px', borderRadius: '10px', fontSize: '10px', fontWeight: 600,
                    background: '#f0f0f0', color: '#666', textTransform: 'capitalize',
                  }}>
                    {item.category}
                  </span>
                </div>
                {item.description && (
                  <div style={{ fontSize: '12px', color: '#999' }}>{item.description}</div>
                )}
                <div style={{ fontSize: '11px', color: '#bbb', marginTop: '2px' }}>
                  Stock: {item.stock} · Sort: {item.sort_order}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '18px', fontWeight: 800, color: '#FF6B00' }}>RM {Number(item.price).toFixed(2)}</div>
                  <div style={{
                    fontSize: '11px',
                    color: (item.stock || 0) <= 5 && (item.stock || 0) > 0 ? '#e65100' : (item.stock || 0) === 0 ? '#d32f2f' : '#4caf50',
                    fontWeight: 600,
                  }}>
                    {item.stock} in stock
                  </div>
                </div>
                <button onClick={() => openEdit(item)}
                  style={{ padding: '6px 14px', background: '#f5f5f5', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}>
                  Edit
                </button>
                <button onClick={() => handleDelete(item.id)}
                  style={{ padding: '6px 14px', background: '#fff0f0', border: '1px solid #ffcdd2', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', color: '#d32f2f' }}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function AdminMerchPage() {
  return (
    <AuthProvider>
      <MerchContent />
    </AuthProvider>
  )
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
