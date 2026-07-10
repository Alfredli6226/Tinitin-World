'use client'

import { AuthProvider } from '@/lib/auth-context'

function CustomersContent() {
  return (
    <div style={{ padding: '30px', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#222' }}>👥 Customers</h1>
          <p style={{ color: '#888', fontSize: '14px', marginTop: '5px' }}>View and manage customer records</p>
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
          + Add Customer
        </button>
      </div>

      <div style={{
        background: 'white',
        borderRadius: '8px',
        padding: '40px',
        textAlign: 'center',
        boxShadow: '0 1px 5px rgba(0,0,0,0.05)',
      }}>
        <div style={{ fontSize: '40px', marginBottom: '15px' }}>👤</div>
        <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#555', marginBottom: '5px' }}>No customers yet</h3>
        <p style={{ fontSize: '13px', color: '#999' }}>
          Customers will appear here once they start booking tickets.
        </p>
      </div>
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
