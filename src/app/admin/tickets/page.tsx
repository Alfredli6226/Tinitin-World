'use client'

import { AuthProvider } from '@/lib/auth-context'

function TicketsContent() {
  const ticketTypes = [
    { name: 'Infant', category: 'infant', price: 'FREE', active: true },
    { name: 'Toddler', category: 'toddler', price: 'RM 25', active: true },
    { name: 'Kid', category: 'kid', price: 'RM 35', active: true },
    { name: 'Teen', category: 'teen', price: 'RM 30', active: true },
    { name: 'Adult', category: 'adult', price: 'RM 15', active: true },
    { name: 'Senior', category: 'senior', price: 'RM 10', active: true },
    { name: 'Bulk (10 Sessions)', category: 'bulk', price: 'RM 250', active: true },
  ]

  return (
    <div style={{ padding: '30px', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#222' }}>🎟️ Tickets</h1>
          <p style={{ color: '#888', fontSize: '14px', marginTop: '5px' }}>Manage ticket types and pricing</p>
        </div>
        <button style={{
          padding: '10px 20px',
          background: '#FF6B00',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          fontWeight: 700,
          cursor: 'pointer',
        }}>
          + Add Ticket Type
        </button>
      </div>

      <div style={{ background: 'white', borderRadius: '8px', boxShadow: '0 1px 5px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #eee' }}>
              <th style={{ textAlign: 'left', padding: '14px 20px', fontSize: '13px', color: '#888', fontWeight: 600 }}>Name</th>
              <th style={{ textAlign: 'left', padding: '14px 20px', fontSize: '13px', color: '#888', fontWeight: 600 }}>Category</th>
              <th style={{ textAlign: 'left', padding: '14px 20px', fontSize: '13px', color: '#888', fontWeight: 600 }}>Price</th>
              <th style={{ textAlign: 'left', padding: '14px 20px', fontSize: '13px', color: '#888', fontWeight: 600 }}>Status</th>
              <th style={{ textAlign: 'right', padding: '14px 20px', fontSize: '13px', color: '#888', fontWeight: 600 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {ticketTypes.map((ticket) => (
              <tr key={ticket.name} style={{ borderBottom: '1px solid #f0f0f0' }}>
                <td style={{ padding: '14px 20px', fontWeight: 600, fontSize: '14px', color: '#333' }}>{ticket.name}</td>
                <td style={{ padding: '14px 20px', fontSize: '13px', color: '#666', textTransform: 'capitalize' }}>{ticket.category}</td>
                <td style={{ padding: '14px 20px', fontSize: '14px', fontWeight: 700, color: '#FF6B00' }}>{ticket.price}</td>
                <td style={{ padding: '14px 20px' }}>
                  <span style={{
                    padding: '3px 10px',
                    borderRadius: '12px',
                    fontSize: '11px',
                    fontWeight: 600,
                    background: ticket.active ? '#e8f5e9' : '#f5f5f5',
                    color: ticket.active ? '#2e7d32' : '#999',
                  }}>
                    {ticket.active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                  <button style={{ padding: '4px 12px', background: '#f5f5f5', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}>Edit</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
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
