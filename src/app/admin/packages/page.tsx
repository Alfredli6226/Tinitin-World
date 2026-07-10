'use client'

import { AuthProvider, useAuth } from '@/lib/auth-context'
import { useEffect, useState, useCallback } from 'react'

type Package = {
  id: string
  name: string
  slug: string
  description: string
  price: number
  duration_days: number | null
  max_visits: number | null
  includes_guardian: boolean
  active: boolean
  created_at: string
}

const DEFAULT_FORM = {
  name: '',
  description: '',
  price: '',
  duration_days: '',
  max_visits: '',
  includes_guardian: true,
  active: true,
}

const TENANT_SLUG = 'tinitin-town'

function PackagesContent() {
  const { user, loading } = useAuth()
  const [packages, setPackages] = useState<Package[]>([])
  const [loadingData, setLoadingData] = useState(true)
  const [message, setMessage] = useState('')
  const [form, setForm] = useState(DEFAULT_FORM)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)

  const loadPackages = useCallback(async () => {
    setLoadingData(true)
    try {
      const res = await fetch(`/api/admin/packages?tenant=${TENANT_SLUG}`)
      const data = await res.json()
      if (res.ok) setPackages(data.packages || [])
      else setMessage('Failed to load packages.')
    } catch { setMessage('Failed to load packages.') }
    setLoadingData(false)
  }, [])

  useEffect(() => {
    if (!loading && user) loadPackages()
  }, [user, loading, loadPackages])

  const resetForm = () => {
    setForm(DEFAULT_FORM)
    setEditingId(null)
    setShowForm(false)
  }

  const openEdit = (pkg: Package) => {
    setForm({
      name: pkg.name || '',
      description: pkg.description || '',
      price: pkg.price?.toString() || '',
      duration_days: pkg.duration_days?.toString() || '',
      max_visits: pkg.max_visits?.toString() || '',
      includes_guardian: pkg.includes_guardian,
      active: pkg.active,
    })
    setEditingId(pkg.id)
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
      duration_days: form.duration_days ? Number(form.duration_days) : null,
      max_visits: form.max_visits ? Number(form.max_visits) : null,
      includes_guardian: form.includes_guardian,
      active: form.active,
      tenant_slug: TENANT_SLUG,
    }

    try {
      const method = editingId ? 'PUT' : 'POST'
      if (editingId) payload.id = editingId

      const res = await fetch(`/api/admin/packages?tenant=${TENANT_SLUG}`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (res.ok) {
        resetForm()
        await loadPackages()
      } else {
        setMessage(data.error || 'Failed to save package')
      }
    } catch {
      setMessage('Failed to save package')
    }
    setSaving(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this package? This cannot be undone.')) return
    try {
      const res = await fetch(`/api/admin/packages?id=${id}&tenant=${TENANT_SLUG}`, { method: 'DELETE' })
      if (res.ok) {
        await loadPackages()
      } else {
        const data = await res.json()
        setMessage(data.error || 'Failed to delete package')
      }
    } catch {
      setMessage('Failed to delete package')
    }
  }

  return (
    <div style={{ padding: '30px', maxWidth: '1100px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#222' }}>📦 Packages</h1>
          <p style={{ color: '#888', fontSize: '14px', marginTop: '5px' }}>Create and manage visit packages</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true) }}
          style={{
            padding: '10px 20px', background: '#FF6B00', color: 'white',
            border: 'none', borderRadius: '6px', fontWeight: 700, cursor: 'pointer',
          }}
        >
          + Add Package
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
            {editingId ? 'Edit Package' : 'Add Package'}
          </h3>
          <form onSubmit={handleSave}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
              <FormField label="Name" required>
                <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                  style={inputStyle} placeholder="e.g. Monthly Pass" />
              </FormField>
              <FormField label="Price (RM)">
                <input type="number" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })}
                  style={inputStyle} placeholder="0.00" />
              </FormField>
              <FormField label="Duration (days)">
                <input type="number" value={form.duration_days} onChange={e => setForm({ ...form, duration_days: e.target.value })}
                  style={inputStyle} placeholder="Optional" />
              </FormField>
              <FormField label="Max Visits">
                <input type="number" value={form.max_visits} onChange={e => setForm({ ...form, max_visits: e.target.value })}
                  style={inputStyle} placeholder="Optional" />
              </FormField>
              <FormField label="Includes Guardian">
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.includes_guardian}
                    onChange={e => setForm({ ...form, includes_guardian: e.target.checked })} />
                  <span style={{ fontSize: '13px', color: '#666' }}>{form.includes_guardian ? 'Yes' : 'No'}</span>
                </label>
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
                  style={{ ...inputStyle, minHeight: '60px', resize: 'vertical' }} placeholder="Package description" />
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
        <div style={{ textAlign: 'center', padding: '40px', color: '#888' }}>Loading packages...</div>
      ) : packages.length === 0 ? (
        <div style={{
          background: 'white', borderRadius: '8px', padding: '40px', textAlign: 'center', boxShadow: '0 1px 5px rgba(0,0,0,0.05)',
        }}>
          <div style={{ fontSize: '40px', marginBottom: '15px' }}>📦</div>
          <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#555', marginBottom: '5px' }}>No packages yet</h3>
          <p style={{ fontSize: '13px', color: '#999' }}>Click "Add Package" to create one.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '15px' }}>
          {packages.map((pkg) => (
            <div key={pkg.id} style={{
              background: 'white', borderRadius: '8px', padding: '20px 25px',
              boxShadow: '0 1px 5px rgba(0,0,0,0.05)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              borderLeft: `4px solid ${pkg.active ? '#4CAF50' : '#ccc'}`,
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#333', margin: 0 }}>{pkg.name}</h3>
                  <span style={{
                    padding: '2px 8px', borderRadius: '10px', fontSize: '10px', fontWeight: 600,
                    background: pkg.active ? '#e8f5e9' : '#f5f5f5',
                    color: pkg.active ? '#2e7d32' : '#999',
                  }}>
                    {pkg.active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div style={{ fontSize: '13px', color: '#888' }}>
                  {pkg.duration_days && `${pkg.duration_days} days`}
                  {pkg.max_visits && ` · ${pkg.max_visits} visits`}
                  {pkg.includes_guardian && ' · Includes guardian'}
                </div>
                {pkg.description && (
                  <div style={{ fontSize: '12px', color: '#aaa', marginTop: '4px' }}>{pkg.description}</div>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div style={{ fontSize: '20px', fontWeight: 800, color: '#FF6B00' }}>RM {Number(pkg.price).toFixed(2)}</div>
                <button onClick={() => openEdit(pkg)}
                  style={{ padding: '6px 14px', background: '#f5f5f5', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}>
                  Edit
                </button>
                <button onClick={() => handleDelete(pkg.id)}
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

export default function AdminPackagesPage() {
  return (
    <AuthProvider>
      <PackagesContent />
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
