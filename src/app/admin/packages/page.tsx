'use client'

import { AuthProvider } from '@/lib/auth-context'

function PackagesContent() {
  const packages = [
    { name: 'Weekend Pass', price: 'RM 80', visits: '1 day', active: true },
    { name: 'Monthly Pass', price: 'RM 200', visits: 'Unlimited', active: true },
    { name: '10-Session Pack', price: 'RM 250', visits: '10 visits', active: true },
  ]

  return (
    <div style={{ padding: '30px', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#222' }}>📦 Packages</h1>
          <p style={{ color: '#888', fontSize: '14px', marginTop: '5px' }}>Create and manage visit packages</p>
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
          + Add Package
        </button>
      </div>

      <div style={{ display: 'grid', gap: '20px' }}>
        {packages.map((pkg) => (
          <div key={pkg.name} style={{
            background: 'white',
            borderRadius: '8px',
            padding: '25px',
            boxShadow: '0 1px 5px rgba(0,0,0,0.05)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#333', marginBottom: '3px' }}>{pkg.name}</h3>
              <p style={{ fontSize: '13px', color: '#888' }}>{pkg.visits} · <span style={{ color: '#FF6B00', fontWeight: 700 }}>{pkg.price}</span></p>
            </div>
            <button style={{ padding: '6px 16px', background: '#f5f5f5', border: '1px solid #ddd', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}>Edit</button>
          </div>
        ))}
      </div>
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
