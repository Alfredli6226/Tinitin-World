'use client'

import { AuthProvider, useAuth } from '@/lib/auth-context'
import { useEffect, useState, useCallback } from 'react'

type Customer = {
  id: string
  name: string
  email: string | null
  phone: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

const TENANT_SLUG = 'tinitin-town'

function CustomersContent() {
  const { user, loading } = useAuth()
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loadingData, setLoadingData] = useState(true)
  const [message, setMessage] = useState('')
  const [search, setSearch] = useState('')
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [editingNotes, setEditingNotes] = useState('')
  const [savingNotes, setSavingNotes] = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)
  const [newCustomer, setNewCustomer] = useState({ name: '', email: '', phone: '', notes: '' })

  const loadCustomers = useCallback(async () => {
    setLoadingData(true)
    try {
      const params = new URLSearchParams({ tenant: TENANT_SLUG })
      if (search) params.set('search', search)
      const res = await fetch(`/api/admin/customers?${params}`)
      const data = await res.json()
      if (res.ok) setCustomers(data.customers || [])
      else setMessage('Failed to load customers.')
    } catch { setMessage('Failed to load customers.') }
    setLoadingData(false)
  }, [search])

  useEffect(() => {
    if (!loading && user) loadCustomers()
  }, [user, loading, loadCustomers])

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newCustomer.name) return
    setSavingNotes(true)
    try {
      const res = await fetch('/api/admin/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newCustomer, tenant_slug: TENANT_SLUG }),
      })
      if (res.ok) {
        setShowAddForm(false)
        setNewCustomer({ name: '', email: '', phone: '', notes: '' })
        await loadCustomers()
      } else {
        const data = await res.json()
        setMessage(data.error || 'Failed to add customer')
      }
    } catch { setMessage('Failed to add customer') }
    setSavingNotes(false)
  }

  const handleSaveNotes = async () => {
    if (!selectedCustomer) return
    setSavingNotes(true)
    try {
      const res = await fetch('/api/admin/customers', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selectedCustomer.id, notes: editingNotes }),
      })
      if (res.ok) {
        setMessage('Notes updated.')
        setSelectedCustomer(null)
        await loadCustomers()
      } else {
        const data = await res.json()
        setMessage(data.error || 'Failed to update notes')
      }
    } catch { setMessage('Failed to update notes') }
    setSavingNotes(false)
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-MY', {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
    })
  }

  return (
    <div style={{ padding: '30px', maxWidth: '1100px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#222' }}>👥 Customers</h1>
          <p style={{ color: '#888', fontSize: '14px', marginTop: '5px' }}>View and manage customer records</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          style={{
            padding: '10px 20px', background: '#FF6B00', color: 'white',
            border: 'none', borderRadius: '6px', fontWeight: 700, cursor: 'pointer',
          }}
        >
          + Add Customer
        </button>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="Search by name, email, or phone..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            width: '100%', maxWidth: '400px', padding: '10px 14px',
            border: '1px solid #ddd', borderRadius: '8px', fontSize: '13px', outline: 'none',
          }}
        />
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

      {showAddForm && (
        <div style={{
          background: 'white', borderRadius: '8px', padding: '25px', marginBottom: '25px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
        }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '20px', color: '#333' }}>Add Customer</h3>
          <form onSubmit={handleAddCustomer}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
              <FormField label="Name" required>
                <input type="text" value={newCustomer.name}
                  onChange={e => setNewCustomer({ ...newCustomer, name: e.target.value })}
                  style={inputStyle} placeholder="Full name" />
              </FormField>
              <FormField label="Email">
                <input type="email" value={newCustomer.email}
                  onChange={e => setNewCustomer({ ...newCustomer, email: e.target.value })}
                  style={inputStyle} placeholder="Email" />
              </FormField>
              <FormField label="Phone">
                <input type="tel" value={newCustomer.phone}
                  onChange={e => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                  style={inputStyle} placeholder="Phone number" />
              </FormField>
              <FormField label="Notes">
                <textarea value={newCustomer.notes}
                  onChange={e => setNewCustomer({ ...newCustomer, notes: e.target.value })}
                  style={{ ...inputStyle, minHeight: '60px', resize: 'vertical' }} placeholder="Notes" />
              </FormField>
            </div>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => setShowAddForm(false)}
                style={{ padding: '10px 20px', background: '#f5f5f5', border: '1px solid #ddd', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
                Cancel
              </button>
              <button type="submit" disabled={savingNotes || !newCustomer.name} style={{
                padding: '10px 20px', background: savingNotes ? '#ccc' : '#FF6B00', color: 'white',
                border: 'none', borderRadius: '6px', fontWeight: 700, cursor: savingNotes ? 'not-allowed' : 'pointer', fontSize: '13px',
              }}>
                Add Customer
              </button>
            </div>
          </form>
        </div>
      )}

      {selectedCustomer && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }} onClick={() => setSelectedCustomer(null)}>
          <div style={{
            background: 'white', borderRadius: '12px', padding: '30px', maxWidth: '500px', width: '90%',
            maxHeight: '80vh', overflowY: 'auto',
          }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '20px' }}>
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#333' }}>{selectedCustomer.name}</h2>
                <p style={{ fontSize: '13px', color: '#888' }}>Customer since {formatDate(selectedCustomer.created_at)}</p>
              </div>
              <button onClick={() => setSelectedCustomer(null)}
                style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#888' }}>
                ✕
              </button>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <div style={{ display: 'grid', gap: '10px' }}>
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#999', textTransform: 'uppercase' }}>Email</div>
                  <div style={{ fontSize: '14px', color: '#333' }}>{selectedCustomer.email || '—'}</div>
                </div>
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 600, color: '#999', textTransform: 'uppercase' }}>Phone</div>
                  <div style={{ fontSize: '14px', color: '#333' }}>{selectedCustomer.phone || '—'}</div>
                </div>
              </div>
            </div>

            <div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#999', marginBottom: '8px', textTransform: 'uppercase' }}>Notes</div>
              <textarea
                value={editingNotes}
                onChange={e => setEditingNotes(e.target.value)}
                style={{
                  width: '100%', padding: '10px 12px', border: '1px solid #ddd', borderRadius: '6px',
                  fontSize: '13px', outline: 'none', minHeight: '100px', resize: 'vertical', boxSizing: 'border-box',
                }}
                placeholder="Add notes about this customer..."
              />
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button onClick={handleSaveNotes} disabled={savingNotes} style={{
                  padding: '8px 16px', background: savingNotes ? '#ccc' : '#FF6B00', color: 'white',
                  border: 'none', borderRadius: '6px', fontWeight: 600, cursor: savingNotes ? 'not-allowed' : 'pointer', fontSize: '12px',
                }}>
                  {savingNotes ? 'Saving...' : 'Save Notes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {loadingData ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#888' }}>Loading customers...</div>
      ) : customers.length === 0 ? (
        <div style={{
          background: 'white', borderRadius: '8px', padding: '40px', textAlign: 'center', boxShadow: '0 1px 5px rgba(0,0,0,0.05)',
        }}>
          <div style={{ fontSize: '40px', marginBottom: '15px' }}>👤</div>
          <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#555', marginBottom: '5px' }}>
            {search ? 'No customers match your search' : 'No customers yet'}
          </h3>
          <p style={{ fontSize: '13px', color: '#999' }}>
            {search ? 'Try a different search term.' : 'Customers will appear here once they start booking tickets.'}
          </p>
        </div>
      ) : (
        <div style={{ background: 'white', borderRadius: '8px', boxShadow: '0 1px 5px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #eee' }}>
                <th style={thStyle}>Name</th>
                <th style={thStyle}>Email</th>
                <th style={thStyle}>Phone</th>
                <th style={thStyle}>Created</th>
                <th style={{ ...thStyle, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                  <td style={{ ...tdStyle, fontWeight: 600 }}>{customer.name}</td>
                  <td style={tdStyle}>{customer.email || '—'}</td>
                  <td style={tdStyle}>{customer.phone || '—'}</td>
                  <td style={tdStyle}>{formatDate(customer.created_at)}</td>
                  <td style={{ ...tdStyle, textAlign: 'right' }}>
                    <button onClick={() => { setSelectedCustomer(customer); setEditingNotes(customer.notes || '') }}
                      style={{ padding: '4px 12px', background: '#f5f5f5', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}>
                      View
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

export default function AdminCustomersPage() {
  return (
    <AuthProvider>
      <CustomersContent />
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

function FormField({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) {
  return (
    <div>
      <label style={{ fontSize: '12px', fontWeight: 600, color: '#555', marginBottom: '6px', display: 'block' }}>
        {label}{required && <span style={{ color: '#d32f2f' }}> *</span>}
      </label>
      {children}
    </div>
  )
}
